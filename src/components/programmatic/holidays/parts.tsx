import Link from "next/link";

import { Fold } from "@/components/Fold";

import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";

import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { SCHOOL_YEARS } from "@/lib/content/school/calendar";
import { YEAR as PLANNER_YEAR } from "@/lib/content/holidays/payload";
import { BOE_2027 } from "@/lib/programmatic/holidays/boe-2027";
import type { CouncilSource } from "@/lib/programmatic/holidays/copy";
import type { Town2027Line } from "@/lib/programmatic/holidays/first-screen";
import { DATE_PAGES, datePath, holidayDataDate } from "@/lib/programmatic/holidays/paths";
import { dateQuestion } from "@/lib/programmatic/holidays/question";
import { SNAPSHOT, type HolidayRow } from "@/lib/programmatic/holidays/data";
import { caEl, type DateLocale, dayMonth, dayMonthYear, weekdayName } from "@/lib/programmatic/holidays/format";
import { TOWN_FOLDS } from "@/lib/programmatic/holidays/folds";
import { HUB_FAQ_TITLE, hubFaq } from "@/lib/programmatic/holidays/hub-faq";
import { GUIDES, OFFICIAL, withHolidayHub, type GuideKey } from "@/lib/programmatic/holidays/links";
import { caA, caDe } from "@/lib/programmatic/holidays/names";

/** Shared pieces of the holiday pages, all server-rendered. */

// The anchors say what the guides answer, with the year people search
// ("calendari laboral 2027", "calendario escolar 2026-2027"): these pages are
// the most-crawled links into both guides.
const SCHOOL_LABEL = (SCHOOL_YEARS.find((y) => todayInCatalonia() <= y.end) ?? SCHOOL_YEARS[SCHOOL_YEARS.length - 1]!).label;

const GUIDE_LABEL: Record<GuideKey, Record<DateLocale, string>> = {
  workCalendar: { ca: `Calendari laboral ${PLANNER_YEAR} de Catalunya`, es: `Calendario laboral ${PLANNER_YEAR} de Cataluña`, en: `Catalonia public holidays ${PLANNER_YEAR}` },
  // 25 Nov 2026: the query's words ("mañana es festivo", "hoy es festivo"); the guide owns the date question, not a place.
  holidayToday: { ca: "És festiu avui o demà a Catalunya?", es: "¿Es festivo hoy o mañana en Cataluña?", en: "Is today or tomorrow a holiday in Catalonia?" },
  localHolidays: { ca: "Festius locals de tots els municipis", es: "Festivos locales de todos los municipios", en: "Local holidays in every town" },
  shops: { ca: "Botigues obertes en diumenges i festius", es: "Tiendas abiertas en domingos y festivos", en: "Shops open on Sundays and holidays" },
  school: { ca: `Calendari escolar ${SCHOOL_LABEL}`, es: `Calendario escolar ${SCHOOL_LABEL}`, en: `Catalonia school calendar ${SCHOOL_LABEL}` },
  // 20 Nov 2026: Catalonia in the anchor (the Spain-wide page owns the national bridge queries).
  decemberBridge: { ca: "El pont de desembre del 2026 a Catalunya", es: "El puente de diciembre de 2026 en Cataluña", en: "The December 2026 long weekend in Catalonia" },
  metroHours: { ca: "Horaris del metro de Barcelona", es: "Horarios del metro de Barcelona", en: "Barcelona metro hours" },
  christmasTraditions: { ca: "Tradicions de Nadal a Catalunya", es: "Tradiciones de Navidad en Cataluña", en: "Catalan Christmas traditions" },
  christmasBarcelona: { ca: "Nadal a Barcelona", es: "Navidad en Barcelona", en: "Christmas in Barcelona" },
  newYear: { ca: "Cap d'Any a Barcelona", es: "Nochevieja en Barcelona", en: "New Year's Eve in Barcelona" },
  castanyada: { ca: "La Castanyada i Tots Sants", es: "La Castañada y Todos los Santos", en: "The Castanyada and All Saints" },
  strikes: { ca: "Vaga avui a Catalunya: què funciona", es: "Huelga hoy en Cataluña: qué funciona", en: "Strike in Catalonia today: what runs" },
  easter2027: { ca: "Setmana Santa 2027 a Catalunya", es: "Semana Santa 2027 en Cataluña", en: "Easter 2027 in Catalonia" },
  bridges2027: { ca: `Ponts ${PLANNER_YEAR} a Catalunya`, es: `Puentes ${PLANNER_YEAR} en Cataluña`, en: `Long weekends ${PLANNER_YEAR} in Catalonia` },
  barcelonaDecember: { ca: "Què fer a Barcelona al desembre", es: "Qué hacer en Barcelona en diciembre", en: "Barcelona in December" },
  grossa: { ca: "La Grossa de Cap d'Any", es: "La Grossa de Cap d'Any", en: "La Grossa de Cap d'Any" },
  reis: { ca: "Cavalcada de Reis a Barcelona", es: "Cabalgata de Reyes en Barcelona", en: "Three Kings parade in Barcelona" },
  schoolFreeDays: { ca: "Hi ha escola el 7 de desembre? Dies de lliure disposició", es: "¿Hay colegio el 7 de diciembre? Días de libre disposición", en: "School free days 2026-27: is there school on 7 December?" },
  decemberBridgeSpain: { ca: "On és festiu el 7 de desembre a Espanya, comunitat per comunitat", es: "Dónde es festivo el 7 de diciembre en España, comunidad por comunidad", en: "Where 7 December is a holiday in Spain, region by region" },
  shopsSpainDecember: { ca: "Botigues obertes el 6, 7 i 8 de desembre a cada comunitat", es: "Tiendas abiertas el 6, 7 y 8 de diciembre en cada comunidad", en: "Shops open on 6, 7 and 8 December in each Spanish region" },
  christmasTransport: { ca: "Metro i trens per Nadal i Cap d'Any 2026-27", es: "Metro y trenes en Navidad y Nochevieja 2026-27", en: "Metro and trains at Christmas and New Year 2026-27" },
};

/**
 * Every date page, "És festiu el …?", grouped by year: since the 2027 pages
 * (2 Nov 2026) there are 34, too many for one undivided list. `first` puts a
 * year first (a date page's own); `exclude` leaves a page out (itself).
 */
export function DateQuestions({ locale, first, exclude, upcoming }: { locale: DateLocale; first?: string; exclude?: string; upcoming?: number }) {
  // `upcoming` (town and comarca pages, 17 Nov 2026): only the next N dates from today. The full list
  // (34 links, ~300 words) was the largest identical block on ~1,850 town pages, and it kept linking
  // days already past; the hub and the date pages still list every date.
  const next = upcoming ? DATE_PAGES.filter((d) => d >= todayInCatalonia()).slice(0, upcoming) : [];
  const pages = next.length > 0 ? next : DATE_PAGES;
  const years = [...(first ? [first] : []), ...pages.map((d) => d.slice(0, 4))].filter((y, i, all) => all.indexOf(y) === i);
  return (
    <>
      {years.map((y) => (
        <div key={y}>
          <h3 className="mt-6 font-sans text-base font-semibold">{y}</h3>
          <ul className="mt-2 grid list-none gap-2 p-0 sm:grid-cols-2">
            {pages.filter((d) => d !== exclude && d.startsWith(y)).map((d) => (
              <li key={d}>
                <Link href={datePath(locale, d)}>{dateQuestion(d, locale)}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

/** The hubs' questions (lib/programmatic/holidays/hub-faq.ts); routes.tsx prints the same items as FAQPage. */
export function HubFaq({ locale }: { locale: DateLocale }) {
  return (
    <section className="ci-prose mt-12" aria-labelledby="ci-hol-faq">
      <h2 id="ci-hol-faq">{HUB_FAQ_TITLE[locale]}</h2>
      {hubFaq(locale).map((item) => (
        <div key={item.question}>
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
        </div>
      ))}
    </section>
  );
}

export function GuideLinks({ keys, locale, title }: { keys: readonly GuideKey[]; locale: DateLocale; title: string }) {
  return (
    <section className="mt-12" aria-labelledby="ci-hol-guides">
      <h2 id="ci-hol-guides">{title}</h2>
      <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
        {withHolidayHub(keys).map((key) => (
          <li key={key}>
            <Link href={GUIDES[key][locale]}>{GUIDE_LABEL[key][locale]}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const SCOPE_LABEL: Record<DateLocale, Record<HolidayRow["kind"], string>> = {
  ca: { catalonia: "Catalunya", local: "Local", aran: "Aran" },
  es: { catalonia: "Cataluña", local: "Local", aran: "Arán" },
  en: { catalonia: "Catalonia", local: "Local", aran: "Aran" },
};

/** Under a local day the council has approved and the DOGC has not yet published (`council-2027.ts`). */
const PENDING_LABEL: Record<DateLocale, string> = {
  ca: "Aprovat per l'Ajuntament, pendent del DOGC",
  es: "Aprobado por el Ayuntamiento, pendiente del DOGC",
  en: "Approved by the council, pending the DOGC order",
};

const COLS: Record<DateLocale, { date: string; name: string; scope: string }> = {
  ca: { date: "Dia", name: "Festa", scope: "Àmbit" },
  es: { date: "Día", name: "Fiesta", scope: "Ámbito" },
  en: { date: "Day", name: "Holiday", scope: "Where" },
};

/**
 * The year's holidays as a compact three-column table; local rows are
 * emphasised. Plain `ci-local-table` rather than the stacked-card `ci-table`:
 * fourteen short rows read better as a table on a phone than as fourteen cards.
 */
export function HolidayTable({ rows, locale, caption }: { rows: HolidayRow[]; locale: DateLocale; caption: string }) {
  const cols = COLS[locale];
  return (
    <div className="ci-table-scroll mt-4">
      <table className="ci-local-table">
        <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{cols.date}</th>
            <th scope="col">{cols.name}</th>
            <th scope="col">{cols.scope}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.date}-${row.kind}`}>
              <td className="whitespace-nowrap">
                <time dateTime={row.date}>
                  {weekdayName(row.date, locale)} {dayMonth(row.date, locale)}
                </time>
              </td>
              <td>
                {row.kind === "local" ? <strong>{row.name}</strong> : row.name.charAt(0).toUpperCase() + row.name.slice(1)}
                {row.where ? <small className="block">{row.where.join(", ")}</small> : null}
                {row.pending ? <small className="block">{PENDING_LABEL[locale]}</small> : null}
              </td>
              <td>{SCOPE_LABEL[locale][row.kind]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Compact inline list of dates: "dilluns 25 de maig · dijous 24 de setembre". */
export function DateList({ dates, locale }: { dates: string[]; locale: DateLocale }) {
  return (
    <ul className="mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
      {dates.map((d) => (
        <li key={d}>
          <time dateTime={d}>
            {weekdayName(d, locale)} {dayMonth(d, locale)}
          </time>
        </li>
      ))}
    </ul>
  );
}

/**
 * Two same-page jumps under a town page's first screen (25 Nov 2026, "Festius" item of the 90-day plan).
 *
 * The first-screen answer is date-free (the page is cached until the nightly rebuild after each of its holidays), so the
 * exact "today / tomorrow" answer, computed in the browser with the Europe/Madrid clock, sits further down in its own
 * box; and the town's calendar (.ics) was in the 2027 section. One line offers both where the reader already is.
 * Plain anchors: no script, no layout shift, nothing the crawler cannot read.
 */
const TOWN_INDEX_LABEL: Record<DateLocale, string> = { ca: "En aquesta pàgina", es: "En esta página", en: "On this page" };

export function TownQuickLinks({ place, locale }: { place: string; locale: DateLocale }) {
  const text = {
    ca: { today: `Avui i demà ${caA(place)} (hora de Catalunya)`, feed: `Afegeix els festius ${caDe(place)} al teu calendari (.ics)`, todayId: "avui" },
    es: { today: `Hoy y mañana en ${place} (hora de Cataluña)`, feed: `Añade los festivos de ${place} a tu calendario (.ics)`, todayId: "avui" },
    en: { today: `Today and tomorrow in ${place} (Catalonia time)`, feed: `Add ${place}'s holidays to your calendar (.ics)`, todayId: "today" },
  }[locale];
  // 3 Dec 2026 (lot 33B): the line doubles as the page's short index (the town pages run 15-20 screens on a phone):
  // today, 2027, shops, questions, then the feed. Section ids: MunicipalityPage / EnglishTownPage.
  const index = TOWN_FOLDS[locale].index;
  const ids = locale === "en" ? { y2027: "holidays-2027", shops: "what-closes", faq: "faq" } : { y2027: "festius-2027", shops: "botigues", faq: "preguntes" };
  return (
    <nav aria-label={TOWN_INDEX_LABEL[locale]} className="ci-town-step mt-3 text-sm">
      <p className="m-0">
        <a href={`#${text.todayId}`}>{text.today}</a>
        {" · "}
        <a href={`#${ids.y2027}`}>{index.y2027}</a>
        {" · "}
        <a href={`#${ids.shops}`}>{index.shops}</a>
        {" · "}
        <a href={`#${ids.faq}`}>{index.faq}</a>
        {" · "}
        <a href="#afegeix-calendari">{text.feed}</a>
      </p>
    </nav>
  );
}

type SourceKey =
  | "localOrder"
  | "amendment"
  | "openData"
  | "regional2026"
  | "regional2027"
  | "treball2027"
  | "shops"
  | "shopsOrder"
  | "shopsOrder2027"
  | "school"
  | "retailLaw"
  | "boe2026"
  | "boe2027"
  | "population";

const SCHOOL = { name: "Ordre EDF/66/2026, de 22 d'abril, calendari escolar dels cursos 2026-2027, 2027-2028 i 2028-2029", ref: "DOGC núm. 9653, de 27.4.2026", url: OFFICIAL.schoolOrder };
const RETAIL = { name: "Llei 18/2017, de l'1 d'agost, de comerç, serveis i fires (text consolidat)", ref: "BOE-A-2017-11320", url: OFFICIAL.llei18_2017 };
const BOE = { name: "Resolución de 17 de octubre de 2025, relación de fiestas laborales para el año 2026", ref: "BOE-A-2025-21667", url: OFFICIAL.boe2026 };
const BOE27 = { name: BOE_2027.name, ref: BOE_2027.ref, url: BOE_2027.url };
/** The Generalitat's own 2027 work-holiday page (read 25 Nov 2026; quote in links.ts), listed after the DOGC order wherever that is cited. */
const TREBALL27 = { name: "Calendari oficial de festes laborals a Catalunya 2027", ref: "Departament d'Empresa i Treball", url: OFFICIAL.treballCalendar2027 };
const SHOPS27 = { name: "Ordre EMT/89/2026, calendari d'obertura comercial en diumenges i festius per al 2027", ref: "DOGC de 28.5.2026", url: OFFICIAL.shopsOrder2027 };

function source(key: SourceKey) {
  const s = SNAPSHOT.sources;
  switch (key) {
    case "localOrder":
      return s.localOrder;
    case "amendment":
      return s.localAmendments[0] ?? null;
    case "openData":
      return { name: s.localOpenData.name, ref: `${s.localOpenData.ref}, ${s.localOpenData.rowsUpdatedAt}`, url: s.localOpenData.url };
    case "regional2026":
      return s.regional["2026"] ?? null;
    case "regional2027":
      return s.regional["2027"] ?? null;
    case "treball2027":
      return TREBALL27;
    case "shops":
      return s.shops;
    case "shopsOrder":
      return s.shopsOrder;
    case "shopsOrder2027":
      return SHOPS27;
    case "school":
      return SCHOOL;
    case "retailLaw":
      return RETAIL;
    case "boe2026":
      return BOE;
    case "boe2027":
      return BOE27;
    case "population":
      return s.population;
  }
}

/** "Font: <the council's page> — Ajuntament de …. Consultada el …", under the council's own days. */
/**
 * The town's 2027 local days in one line on the first screen (first-screen.ts
 * `town2027Line`), with a jump to the page's 2027 section. Plain server HTML.
 */
export function Town2027FirstLine({ line, anchor }: { line: Town2027Line; anchor: string }) {
  return (
    <p className="ci-callout ci-callout-official" data-town-2027={line.state}>
      <strong>{line.strong}</strong>
      {line.text} <a href={`#${anchor}`}>{line.link}</a>
    </p>
  );
}

export function CouncilSourceLine({ source }: { source: CouncilSource }) {
  return (
    <p className="text-sm">
      {source.lead}{" "}
      <a href={source.url} rel="noopener nofollow" target="_blank">
        {source.name}
      </a>
      <span className="text-[var(--color-muted)]">
        {" "}
        — {source.ref}. {source.read}
      </span>
    </p>
  );
}

const SOURCES_MORE: Record<DateLocale, (n: number) => string> = {
  ca: (n) => `Les altres ${n} fonts`,
  es: (n) => `Las otras ${n} fuentes`,
  en: (n) => `The other ${n} sources`,
};

function sourceLine({ key, item }: { key: string; item: { name: string; ref: string; url: string } }) {
  return (
    <li key={key}>
      <span>
        <a href={item.url} rel="noopener nofollow" target="_blank">
          {item.name}
        </a>
        <span className="text-[var(--color-muted)]"> — {item.ref}</span>
      </span>
    </li>
  );
}

export function Sources({
  keys,
  locale,
  title,
  extra = [],
  readOn = holidayDataDate(),
}: {
  keys: readonly SourceKey[];
  locale: DateLocale;
  title: string;
  /** Sources outside the snapshot, listed last: the council's page for next year's days. */
  extra?: readonly { name: string; ref: string; url: string }[];
  /** When the newest of these sources was read: the family's data date (paths.ts, the same as the Dataset's dateModified and the sitemap's lastmod) unless the page reads one after it. */
  readOn?: string;
}) {
  const read = dayMonthYear(readOn, locale);
  const readLine = { ca: `Dades llegides ${caEl(read)} de les fonts oficials.`, es: `Datos leídos el ${read} de las fuentes oficiales.`, en: `Data read on ${read} from the official sources.` }[locale];
  const items = [...keys.flatMap((key) => (key === "regional2027" ? [key, "treball2027" as const] : [key])).map((key) => ({ key, item: source(key) })), ...extra.map((item) => ({ key: item.url, item }))].filter(
    (entry): entry is { key: string; item: NonNullable<ReturnType<typeof source>> } => Boolean(entry.item),
  );
  const shown = items.length > 8 ? 5 : items.length;
  return (
    <section className="ci-measure mt-12" aria-labelledby="ci-hol-sources">
      <h2 id="ci-hol-sources" className="font-sans text-base font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-xs text-[var(--color-muted)]">
        <time dateTime={readOn}>{readLine}</time>
      </p>
      {/* 3 Dec 2026 (lot 33B): past eight sources, the first five show and the rest fold (components/Fold.tsx). */}
      {[items.slice(0, shown), items.slice(shown)].map((part, partIndex) =>
        part.length === 0 ? null : partIndex === 1 ? (
          <Fold key="more" summary={SOURCES_MORE[locale](part.length)} className="mt-3">
            <ol className="ci-sources" style={{ counterReset: `source ${shown}` }}>
              {part.map(sourceLine)}
            </ol>
          </Fold>
        ) : (
          <ol key="shown" className="ci-sources mt-3">
            {part.map(sourceLine)}
          </ol>
        ),
      )}
      <SourcesPolicyLink locale={locale} />
    </section>
  );
}

export type { SourceKey };
