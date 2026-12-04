import { AdSlot } from "@/components/AdSlot";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { b2href } from "@/lib/content/batch02/shared";
import { SATURDAY_SOURCES } from "@/lib/content/holidays/saturday";
import { getMessages } from "@/lib/i18n";
import { BOE_2026 } from "@/lib/programmatic/holidays/boe-2026";
import { REGIONS, type Region } from "@/lib/programmatic/holidays/boe-2027";
import { GUIDES } from "@/lib/programmatic/holidays/links";
import { caEl, type DateLocale, dayMonth, dayMonthYear, longDate } from "@/lib/programmatic/holidays/format";
import { datePath, hubPath, isDatePage } from "@/lib/programmatic/holidays/paths";
import { dateQuestion } from "@/lib/programmatic/holidays/question";
import { names } from "@/lib/programmatic/spain-2027/communities";
import { BRIDGES, HUB, compactDates, runLine, weekdayDate } from "@/lib/programmatic/spain-2027/copy";
import {
  COMPUTED_NOTE,
  dayDescription,
  dayH1,
  dayLead,
  dayListName,
  dayNotes,
  dayQuestion,
  daySections,
  dayShape,
  dayTitle,
  dayVerdict,
  hubDayWords,
  whereWords,
  workingIn,
} from "@/lib/programmatic/spain-2027/day-copy";
import {
  computedNote,
  dayDescriptionIntl,
  dayH1Intl,
  dayLeadIntl,
  dayListNameIntl,
  dayNotesIntl,
  dayQuestionIntl,
  daySectionsIntl,
  dayTitleIntl,
  dayVerdictIntl,
  runLineIntl,
  weekdayDateIntl,
  whereWordsIntl,
  workingInIntl,
  type IntlLocale,
} from "@/lib/programmatic/spain-2027/day-copy-intl";
import { BRIDGES_INTL, HUB_INTL } from "@/lib/programmatic/spain-2027/copy-intl";
import { DAY_CITIES_HEAD, DAY_CITIES_UI, dayCityRows } from "@/lib/programmatic/spain-2027/day-cities";
import { reyesEve } from "@/lib/programmatic/spain-2027/day-reyes";
import { dayWhereLine, regionalHolders } from "@/lib/programmatic/spain-2027/day-where-line";
import { DAY_LIST_UI, DAY_WHERE_HEAD, dayHolidayLabel, dayPlaceLabel, dayWhereCaption, dayWhereRows, printedDayFaq } from "@/lib/programmatic/spain-2027/day-faq";
import { DAY_PAGES, SPAIN_DAYS, change2026, dayRuns, hasDayPage, isWeekend, neighbours, spainDay, type SpainDay } from "@/lib/programmatic/spain-2027/days";
import { editionBridgesPath, editionCommunityPath } from "@/lib/programmatic/spain-2027/editions";
import { SPAIN_MAIN } from "@/lib/programmatic/spain-2027/main-urls";
import { isLowDemandPath } from "@/lib/seo/low-demand";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { dayReadOn } from "@/lib/programmatic/holidays/day-reread";
import { spainNextAfterPast } from "@/lib/programmatic/holidays/past-day";
import { PastDayNotice } from "@/components/programmatic/holidays/PastDayNotice";
import { easterOwnerLine } from "@/lib/programmatic/spain-2027/day-easter-owner";
import { communityPath, indexableDayPages, spainBridgesPath, spainDayPath, spainDayTranslations } from "@/lib/programmatic/spain-2027/paths";
import { BOE_REF, SOURCES, SOURCES_READ_ON } from "@/lib/programmatic/spain-2027/sources";
import { breadcrumbSchema, datasetSchema, faqSchema, graph } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

/**
 * "¿Es festivo el 19 de marzo de 2027?" for all Spain, in three languages
 * (/es/festivos/2027/dia/…, /ca/festius/2027/dia/…, /en/holidays/2027/day/…),
 * the Spanish hub's list of those days and the link the community tables put
 * on each date. Every word comes from `day-copy.ts` (Spanish) or
 * `day-copy-intl.ts` (Catalan, English), every fact from `days.ts`. Body
 * links stay in the page's language: the community pages are Spanish only,
 * so the Catalan and English editions name each territory without a link.
 */

const NOT_FOUND: Metadata = { robots: { index: false, follow: false } };

/** The BOE's terms of reuse, as the community pages cite them. */
const BOE_REUSE = "https://www.boe.es/informacion/aviso_legal/index.php#reutilizacion";
const CREATOR = "Ministerio de Trabajo y Economía Social. Dirección General de Trabajo";

/** The page's words in one language: the Spanish module, or the Catalan/English one. */
interface DayWords {
  h1: (iso: string) => string;
  question: (iso: string) => string;
  title: (iso: string, day: SpainDay) => string;
  description: (day: SpainDay) => string;
  verdict: (day: SpainDay) => string;
  lead: (day: SpainDay) => string;
  notes: (day: SpainDay) => string[];
  sections: (day: SpainDay) => ReturnType<typeof daySections>;
  working: (day: SpainDay) => Region[];
  where: (regions: readonly Region[]) => string;
  run: (run: Parameters<typeof runLine>[0]) => string;
  note: string;
  place: (r: Region) => string;
  holiday: (name: string) => string;
  weekdayDate: (iso: string) => string;
  /** The everyday name in link labels ("Reyes", "Jueves Santo"), or null. */
  listName: (day: SpainDay) => string | null;
}

const ES_WORDS: DayWords = {
  h1: dayH1,
  question: dayQuestion,
  title: dayTitle,
  description: dayDescription,
  verdict: dayVerdict,
  lead: dayLead,
  notes: dayNotes,
  sections: daySections,
  working: workingIn,
  where: whereWords,
  run: runLine,
  note: COMPUTED_NOTE,
  place: (r) => dayPlaceLabel(r, "es"),
  holiday: (name) => dayHolidayLabel(name, "es"),
  weekdayDate,
  listName: dayListName,
};

function intlWords(L: IntlLocale): DayWords {
  return {
    h1: (iso) => dayH1Intl(iso, L),
    question: (iso) => dayQuestionIntl(iso, L),
    title: (iso, day) => dayTitleIntl(iso, day, L),
    description: (day) => dayDescriptionIntl(day, L),
    verdict: (day) => dayVerdictIntl(day, L),
    lead: (day) => dayLeadIntl(day, L),
    notes: (day) => dayNotesIntl(day, L),
    sections: (day) => daySectionsIntl(day, L),
    working: workingInIntl,
    where: (regions) => whereWordsIntl(regions, L),
    run: (run) => runLineIntl(run, L),
    note: computedNote(L),
    place: (r) => dayPlaceLabel(r, L),
    holiday: (name) => dayHolidayLabel(name, L),
    weekdayDate: (iso) => weekdayDateIntl(iso, L),
    listName: (day) => dayListNameIntl(day, L),
  };
}

export function dayWords(locale: DateLocale): DayWords {
  return locale === "es" ? ES_WORDS : intlWords(locale);
}

/** The interface words around the copy, per language. */
const UI = {
  ca: {
    parent: HUB_INTL.ca.breadcrumb,
    ...DAY_LIST_UI.ca,
    catalonia: "A Catalunya, amb les festes locals de cada municipi:",
    easter: "Pasqua 2027 a Catalunya: quins dies són festius, les vacances escolars i els ponts, a",
    easterLink: "Setmana Santa 2027 a Catalunya",
    december: "El Nadal, Cap d'Any i Reis, comunitat per comunitat, amb els dies que cal demanar:",
    decemberLink: "pont de desembre del 2026 i Reis a Espanya",
    decemberBack: "Pont de desembre del 2026 a Espanya",
    reis: "La vigília, les cavalcades de Barcelona i altres ciutats de Catalunya: el que ja han publicat els ajuntaments, a",
    reisLink: "Cavalcada de Reis 2027 a Barcelona i Catalunya",
    citiesJump: "Totes les ciutats, a la taula.",
    nav: "Festius anterior i següent",
    others: (year: string) => `Altres festius del ${year} a Espanya, dia a dia`,
    hub: `${HUB_INTL.ca.breadcrumb}: festius per comunitat`,
    towns: "Festius a Catalunya, municipi per municipi",
    bridges: `${BRIDGES_INTL.ca.breadcrumb} a Espanya`,
    sources: "Fonts oficials",
    read: (date: string) => `Llegides ${caEl(date)} als butlletins oficials.`,
    spain: "Espanya",
  },
  es: {
    parent: HUB.breadcrumb,
    ...DAY_LIST_UI.es,
    catalonia: "En Cataluña, con las fiestas locales de cada municipio:",
    easter: "Semana Santa y Pascua 2027 en Cataluña: qué días son festivos, las vacaciones escolares y los puentes, en",
    easterLink: "Semana Santa 2027 en Cataluña",
    december: "La Navidad, el Año Nuevo y Reyes, comunidad por comunidad, con los días que hay que pedir:",
    decemberLink: "puente de diciembre 2026 y Reyes en España",
    decemberBack: "Puente de diciembre 2026 en España",
    reis: "La víspera, las cabalgatas de Barcelona y otras ciudades de Cataluña: lo que ya han publicado los ayuntamientos, en",
    reisLink: "Cabalgata de Reyes 2027 en Barcelona y Cataluña",
    citiesJump: "Todas las ciudades, en la tabla.",
    nav: "Festivos anterior y siguiente",
    others: (year: string) => `Otros festivos de ${year}, día a día`,
    hub: `${HUB.breadcrumb}: festivos por comunidad`,
    towns: "Festivos en Cataluña, municipio a municipio",
    bridges: `${BRIDGES.breadcrumb} en España`,
    sources: "Fuentes oficiales",
    read: (date: string) => `Leídas el ${date} en los boletines oficiales.`,
    spain: "España",
  },
  en: {
    parent: HUB_INTL.en.breadcrumb,
    ...DAY_LIST_UI.en,
    catalonia: "In Catalonia, with each town's local holidays:",
    easter: "Easter 2027 in Catalonia: which days are public holidays, the school break and the long weekends, in",
    easterLink: "Easter 2027 in Catalonia",
    december: "Christmas, New Year and Epiphany, region by region, with the days to take off:",
    decemberLink: "December 2026 holidays and Epiphany in Spain",
    decemberBack: "December 2026 holidays in Spain",
    reis: "The parades on the eve in Barcelona and other Catalan towns: what the councils have published so far, in",
    reisLink: "Three Kings Parade 2027 in Barcelona and Catalonia",
    citiesJump: "Every city, in the table.",
    nav: "Previous and next holidays",
    others: (year: string) => `Other ${year} holidays in Spain, day by day`,
    hub: `${HUB_INTL.en.breadcrumb}, region by region`,
    towns: "Public holidays in Catalonia, town by town",
    bridges: `${BRIDGES_INTL.en.breadcrumb} in Spain`,
    sources: "Official sources",
    read: (date: string) => `Read on ${date} in the official bulletins.`,
    spain: "Spain",
  },
} as const satisfies Record<DateLocale, unknown>;

export function dayCrumbs(iso: string, locale: DateLocale = "es"): Crumb[] {
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: UI[locale].parent, href: SPAIN_MAIN[locale] },
    { label: dayWords(locale).h1(iso), href: spainDayPath(iso, locale) },
  ];
}

interface Source {
  title: string;
  ref: string;
  url: string;
}

/** The texts behind one day: the BOE always; the local days' own texts; a decree's move; 2026's table; a Saturday's case law. */
function daySources(day: SpainDay): Source[] {
  const out: Source[] = [BOE_REF];
  for (const h of day.holders) if (h.source) out.push(h.source);
  // 3 Dec 2026 (36C): the community's own 2027 calendar text, named in the "where" line under the lead.
  for (const r of regionalHolders(day)) out.push(r.text);
  for (const h of day.holders) {
    const d = SOURCES[h.region].decree;
    if (h.movedFrom && d.status === "published") out.push(d.text);
  }
  if (change2026(day)) out.push({ title: BOE_2026.name, ref: BOE_2026.ref, url: BOE_2026.url });
  if (isWeekend(day.date) && day.regions.length > 0) out.push(...SATURDAY_SOURCES.map((s) => ({ title: s.name, ref: s.ref, url: s.url })));
  return out.filter((s, i) => out.findIndex((x) => x.url === s.url) === i);
}

/**
 * A territory, linked to its 2027 page in the page's language. In Catalan and
 * English most community pages are out of the index (lib/seo/low-demand.ts):
 * those are named without a link.
 */
function Place({ r, locale }: { r: Region; locale: DateLocale }) {
  const label = dayWords(locale).place(r);
  if (locale === "es") return <Link href={communityPath(names(r))}>{label}</Link>;
  const href = editionCommunityPath(locale, r);
  return isLowDemandPath(href) ? <>{label}</> : <Link href={href}>{label}</Link>;
}

/** Inline list of territories: "Galicia, Madrid y Murcia". */
function RegionLinks({ regions, locale }: { regions: readonly Region[]; locale: DateLocale }) {
  const and = locale === "ca" ? " i " : locale === "es" ? " y " : " and ";
  return (
    <>
      {regions.map((r, i) => (
        <span key={r}>
          {i === 0 ? "" : i === regions.length - 1 ? and : ", "}
          <Place r={r} locale={locale} />
        </span>
      ))}
    </>
  );
}

/** A date in a table or list, linked to its day page (same language) when it has one. */
export function DayDateLink({ iso, children, locale = "es" }: { iso: string; children: ReactNode; locale?: DateLocale }) {
  return hasDayPage(iso) ? <Link href={spainDayPath(iso, locale)}>{children}</Link> : <>{children}</>;
}

/**
 * A date linked to its day page only where Google keeps that page (1 Dec
 * 2026, plan item 1.6): in Spanish every day page; in ca and en the one or
 * two outside the low-demand list (`indexableDayPages`). The Catalan and
 * English city tables use it; a link to a noindex page passes nothing on.
 */
export function KeptDayLink({ iso, children, locale }: { iso: string; children: ReactNode; locale: DateLocale }) {
  return indexableDayPages(locale).includes(iso) ? <Link href={spainDayPath(iso, locale)}>{children}</Link> : <>{children}</>;
}

/**
 * The "Dia a dia / Día a día / Day by day" row of the Catalan and English
 * hubs and the Catalonia pages (25 Nov 2026 internal-link audit): the day
 * pages of the page's language that Google keeps. Pages in the low-demand
 * list (lib/seo/low-demand.ts) are never linked; in ca and en that leaves
 * /ca/festius/2027/dia/29-marc/ and /en/holidays/2027/day/8-september/. The
 * Spanish hub lists every day in `SpainDayIndex` instead. Links read as the
 * query ("És festiu el 29 de març?"). Nothing renders when no day page is
 * indexable.
 */
export function DayByDayRow({ locale }: { locale: DateLocale }) {
  const days = indexableDayPages(locale);
  if (days.length === 0) return null;
  const label = locale === "ca" ? "Dia a dia" : locale === "es" ? "Día a día" : "Day by day";
  const w = dayWords(locale);
  return (
    <p>
      <strong>{label}:</strong>{" "}
      {days.map((iso, i) => (
        <span key={iso}>
          {i > 0 ? " · " : ""}
          <Link href={spainDayPath(iso, locale)}>{w.question(iso)}</Link>
        </span>
      ))}
    </p>
  );
}

/* ------------------------------------------------------------- Day page --- */

function WhereLists({ day, locale }: { day: SpainDay; locale: DateLocale }) {
  const w = dayWords(locale);
  const ui = UI[locale];
  if (day.moved) {
    const moved = new Set(day.moved.to.flatMap((t) => t.regions));
    return (
      <ul>
        {day.moved.to.map((t) => (
          <li key={t.date}>
            {ui.movedTo}{" "}
            <DayDateLink iso={t.date} locale={locale}>
              {w.weekdayDate(t.date)}
            </DayDateLink>
            : <RegionLinks regions={t.regions} locale={locale} />
          </li>
        ))}
        <li>
          {ui.notMoved}: <RegionLinks regions={REGIONS.filter((r) => !moved.has(r))} locale={locale} />
        </li>
      </ul>
    );
  }
  if (day.national) {
    return (
      <p>
        <RegionLinks regions={REGIONS} locale={locale} />.
      </p>
    );
  }
  // Plan 2.1 (1 Dec 2026): a table of the nineteen BOE columns, holiday first, then working day (day-faq.ts).
  const head = DAY_WHERE_HEAD[locale];
  return (
    <div className="ci-table-scroll mt-4">
      <table className="ci-local-table">
        <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{dayWhereCaption(day, locale)}</caption>
        <thead>
          <tr>
            <th scope="col">{head.place}</th>
            <th scope="col">{dayMonth(day.date, locale)}</th>
            <th scope="col">{head.holiday}</th>
          </tr>
        </thead>
        <tbody>
          {dayWhereRows(day, locale).map((r) => (
            <tr key={r.region}>
              <th scope="row" className="font-normal">
                <Place r={r.region} locale={locale} />
              </th>
              <td>{r.on ? <strong>{ui.on}</strong> : ui.off}</td>
              <td>{r.holiday || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The cities whose 2027 local days fall on this date (day-cities.ts): every one named, the indexable pages linked. */
export function DayCities({ iso, locale }: { iso: string; locale: DateLocale }) {
  const cities = dayCityRows(iso, locale);
  if (cities.length === 0) return null;
  const ui = DAY_CITIES_UI[locale];
  const head = DAY_CITIES_HEAD[locale];
  // Plan 2.1 (1 Dec 2026): a table (city, community, the day's name, its text), cards on a phone.
  return (
    <>
      <h3 id="ci-dia-ciudades">{ui.heading(dayMonth(iso, locale), cities.length)}</h3>
      <p>{ui.intro}</p>
      <div className="ci-table-scroll mt-4">
        <table className="ci-local-table ci-stack-table">
          <thead>
            <tr>
              <th scope="col">{head.city}</th>
              <th scope="col">{head.community}</th>
              <th scope="col">{head.holiday}</th>
              <th scope="col">{head.source}</th>
            </tr>
          </thead>
          <tbody>
            {cities.map((c) => (
              <tr key={`${c.city.region}-${c.city.slug}`}>
                <th scope="row">{c.href ? <Link href={c.href}>{c.name}</Link> : c.name}</th>
                <td data-label={head.community}>{c.community}</td>
                <td data-label={head.holiday}>{c.holiday}</td>
                <td data-label={head.source}>{c.pending ? <small>{c.source}</small> : c.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function BridgeList({ day, locale }: { day: SpainDay; locale: DateLocale }) {
  const w = dayWords(locale);
  const runs = dayRuns(day);
  if (runs.length === 0) return null;
  return (
    <>
      <ul>
        {runs.map((g) => (
          <li key={`${g.run.from}-${g.run.to}-${g.run.take.join()}`}>
            {w.run(g.run)} — {UI[locale].in} {g.regions.length >= 10 ? w.where(g.regions) : <RegionLinks regions={g.regions} locale={locale} />}.
          </li>
        ))}
      </ul>
      <p className="text-sm text-[var(--color-muted)]">{w.note}</p>
    </>
  );
}

/** The day's short label in the "other days" list: "19 mar" (Spanish, as the hub), "19 de març", "19 March". */
function shortDay(iso: string, locale: DateLocale): string {
  return locale === "es" ? compactDates([iso]) : dayMonth(iso, locale);
}

/**
 * 25 Nov 2026 (Easter 2027 cluster): the Spain-wide pages of the days that move with
 * Easter (Maundy Thursday, Good Friday, Easter Monday) take "pasqua 2027" and
 * "dilluns de pasqua 2027" (48 + 18 impressions, ca) and "easter holiday 2027" (en);
 * each sends those readers to the Easter 2027 guide, which owns them. A test pins
 * the list against the Easter guide's own dates. 4 Dec 2026 (42D): GSC shows the
 * guide owns "setmana santa 2027" and the Catalonia Easter Monday date page owns
 * "pasqua 2027" (day-easter-owner.ts links it on the first screen).
 */
export const EASTER_DAYS_2027: readonly string[] = ["2027-03-25", "2027-03-26", "2027-03-29"];

export function SpainDayPage({ iso, locale = "es" }: { iso: string; locale?: DateLocale }) {
  const day = spainDay(iso)!;
  const w = dayWords(locale);
  const ui = UI[locale];
  const sections = w.sections(day);
  const notes = w.notes(day);
  const { prev, next } = neighbours(iso);
  const sources = daySources(day);
  // Plan 2.3: the day's own re-reading four weeks before the date, when later than the family's reading.
  const readOn = dayReadOn(iso, SOURCES_READ_ON);
  const shape = dayShape(day);
  const where = dayWhereLine(day, locale);
  const easterOwner = easterOwnerLine(iso, locale);
  const december = b2href("decemberBridgeSpain", locale);
  // The year's main page in this language (main-urls.ts): every day page links it, in the breadcrumb and below.
  const lastLink = SPAIN_MAIN[locale];

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={dayCrumbs(iso, locale)} locale={locale} />
          <h1 className="ci-measure">{w.h1(iso)}</h1>
          <ShareBar locale={locale} path={crumbPath(dayCrumbs(iso, locale))} title={w.h1(iso)} contentType="holidays_2027_day" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <div className="ci-today">
            <p className={`ci-today-answer ${shape === "national" || shape === "most" ? "is-holiday" : "is-not"}`}>{w.verdict(day)}</p>
            <p className="ci-today-date">
              <time dateTime={iso}>{longDate(iso, locale)}</time>
            </p>
          </div>
          {/* Plan 2.4 (1 Dec 2026): once the date has gone by, the next day page (rebuilt nightly, past-day.ts). */}
          <PastDayNotice next={spainNextAfterPast(iso, todayInCatalonia(), locale, w.question)} />
          <p className="ci-lead">{w.lead(day)}</p>
          {/* 3 Dec 2026 (36C): where, in one line, before the table: the decree's words and the cities (day-where-line.ts). */}
          {where ? (
            <p>
              {where.text}
              {where.cities.length > 0 ? (
                <>
                  {" "}
                  <a href="#ci-dia-ciudades">{ui.citiesJump}</a>
                </>
              ) : null}
            </p>
          ) : null}
          {/* 4 Dec 2026 (42D): "pasqua 2027" belongs to the Catalonia Easter Monday date page (day-easter-owner.ts). */}
          {easterOwner ? (
            <p>
              {easterOwner.before}
              <Link href={easterOwner.href}>{easterOwner.label}</Link>
            </p>
          ) : null}
          {iso === "2027-01-06" ? (
            <>
              {/* 3 Dec 2026 (36C): the eve and the parade times already published (day-reyes.ts). */}
              <p>{reyesEve(locale).text}</p>
              <p>
                {ui.december} <Link href={december}>{ui.decemberLink}</Link>.
              </p>
              {/* 2 Dec 2026 (28B): "dia de reyes 2027" readers; the parade guide owns "cabalgata de reyes 2027". */}
              <p>
                {ui.reis} <Link href={b2href("reis", locale)}>{ui.reisLink}</Link>.
              </p>
            </>
          ) : null}
          {notes.map((n) => (
            <p key={n}>{n}</p>
          ))}

          {/* After the lead and the notes (text), never right under the December link (28 Nov 2026 audit):
              on 6 Jan without notes there is no box. */}
          {iso === "2027-01-06" && notes.length === 0 ? null : <AdSlot kind="top" locale={locale} path={crumbPath(dayCrumbs(iso, locale))} />}
          {sections.map((s) => (
            <section key={s.id} aria-labelledby={`ci-dia-${s.id}`}>
              <h2 id={`ci-dia-${s.id}`}>{s.question}</h2>
              <p>{s.printed}</p>
              {s.more?.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {s.id === "puente" ? <BridgeList day={day} locale={locale} /> : null}
              {s.id === "cataluna" ? (
                // The Catalonia date page has the towns list, schools and transport; without one, the towns hub.
                <p>
                  {ui.catalonia}{" "}
                  {isDatePage(iso) ? <Link href={datePath(locale, iso)}>{dateQuestion(iso, locale)}</Link> : <Link href={hubPath(locale)}>{ui.towns}</Link>}
                </p>
              ) : null}
              {s.id === "donde" ? (
                <>
                  <WhereLists day={day} locale={locale} />
                  <DayCities iso={iso} locale={locale} />
                  {EASTER_DAYS_2027.includes(iso) ? (
                    <p>
                      {ui.easter} <Link href={GUIDES.easter2027[locale]}>{ui.easterLink}</Link>.
                    </p>
                  ) : null}
                </>
              ) : null}
            </section>
          ))}
        </div>

        <nav className="mt-12 flex flex-wrap justify-between gap-4" aria-label={ui.nav}>
          {prev ? <Link href={spainDayPath(prev, locale)}>← {w.question(prev)}</Link> : <Link href={december}>← {ui.decemberBack}</Link>}
          {next ? <Link href={spainDayPath(next, locale)}>{w.question(next)} →</Link> : <Link href={lastLink}>{ui.parent} →</Link>}
        </nav>

        <section className="mt-12" aria-labelledby="ci-dia-otros">
          <h2 id="ci-dia-otros">{ui.others(iso.slice(0, 4))}</h2>
          <p>
            {DAY_PAGES.filter((d) => d !== iso).map((d, i) => {
              // 2 Dec 2026 (28B): the everyday name in the anchor ("6 ene (Reyes)", "27 may (Corpus Christi)").
              const name = w.listName(spainDay(d)!);
              return (
                <span key={d}>
                  {i > 0 ? " · " : ""}
                  <Link href={spainDayPath(d, locale)}>{name ? `${shortDay(d, locale)} (${name})` : shortDay(d, locale)}</Link>
                </span>
              );
            })}
          </p>
          <p className="mt-4 text-sm">
            <Link href={lastLink}>{ui.hub}</Link>
            {" · "}
            <Link href={locale === "es" ? spainBridgesPath() : editionBridgesPath(locale)}>{ui.bridges}</Link>
            {locale === "es" ? null : (
              <>
                {" · "}
                <Link href={hubPath(locale)}>{ui.towns}</Link>
              </>
            )}
          </p>
        </section>

        <section className="ci-measure mt-12" aria-labelledby="ci-dia-fuentes">
          <h2 id="ci-dia-fuentes" className="font-sans text-base font-semibold">
            {ui.sources}
          </h2>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            <time dateTime={readOn}>{ui.read(dayMonthYear(readOn, locale))}</time>
          </p>
          <ol className="ci-sources mt-3">
            {sources.map((s) => (
              <li key={s.url}>
                <span>
                  <a href={s.url} rel="noopener nofollow" target="_blank">
                    {s.title}
                  </a>
                  <span className="text-[var(--color-muted)]"> — {s.ref}</span>
                </span>
              </li>
            ))}
          </ol>
          <SourcesPolicyLink locale={locale} />
        </section>
        <ShareBar locale={locale} path={crumbPath(dayCrumbs(iso, locale))} title={w.h1(iso)} contentType="holidays_2027_day" variant="full" />
      </div>
    </article>
  );
}

export function spainDayMetadata(iso: string, locale: DateLocale = "es"): Metadata {
  const day = spainDay(iso);
  if (!day?.page) return NOT_FOUND;
  const w = dayWords(locale);
  return buildMetadata({ locale, path: spainDayPath(iso, locale), title: w.title(iso, day), description: w.description(day), translations: spainDayTranslations(iso) });
}

export function SpainDayRoute({ iso, locale = "es" }: { iso: string; locale?: DateLocale }) {
  const day = spainDay(iso)!;
  const w = dayWords(locale);
  const path = spainDayPath(iso, locale);
  return (
    <>
      <SiteHeader locale={locale} translations={spainDayTranslations(iso)} />
      <main id="main">
        <SpainDayPage iso={iso} locale={locale} />
      </main>
      <JsonLd
        json={graph([
          breadcrumbSchema(dayCrumbs(iso, locale)),
          // What the page prints under each question (day-faq.ts), as FAQPage.
          faqSchema([{ type: "faq", items: printedDayFaq(day, locale) }]),
          datasetSchema({
            path,
            name: w.h1(iso),
            description: w.description(day),
            locale,
            creator: CREATOR,
            license: BOE_REUSE,
            isBasedOn: daySources(day).map((s) => s.url),
            spatialCoverage: UI[locale].spain,
            temporalCoverage: iso,
            dateModified: dayReadOn(iso, SOURCES_READ_ON),
          }),
        ])}
      />
      <SiteFooter locale={locale} />
    </>
  );
}

/* ------------------------------------------------------------------ Hub --- */

/** The Spanish hub's list: every date that is a day off somewhere in 2027, linked where it has a page. */
export function SpainDayIndex() {
  return (
    <section aria-labelledby="ci-es27-dias">
      <h2 id="ci-es27-dias">¿Es festivo…? Los festivos de 2027, día a día</h2>
      <p>Cada fecha con su respuesta para toda España: dónde es festivo, dónde no y qué puente hace.</p>
      <ul>
        {SPAIN_DAYS.map((d) => {
          const words = hubDayWords(d);
          // 2 Dec 2026 (28B): the everyday name in the link when the BOE's name differs ("miércoles 6 de enero (Reyes)").
          const name = dayListName(d);
          const label = name && !words.includes(name) ? `${weekdayDate(d.date)} (${name})` : weekdayDate(d.date);
          return (
            <li key={d.date}>
              <strong>
                <DayDateLink iso={d.date}>{label}</DayDateLink>
              </strong>
              : {words}.
            </li>
          );
        })}
      </ul>
    </section>
  );
}
