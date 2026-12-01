import { AdSlot } from "@/components/AdSlot";
import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { WidgetHubLink } from "@/components/programmatic/embed-2027/WidgetLink";
import { LeaveHubLink } from "@/components/programmatic/leave-2027/LeaveLink";
import { WorkingDaysCommunityLink, WorkingDaysHubLink } from "@/components/programmatic/working-days/WorkingDaysLink";
import { CalculatorsHubLink } from "@/components/programmatic/calculators/MoreCalculators";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { PreferredSource } from "@/components/share/PreferredSource";
import { getMessages } from "@/lib/i18n";
import { municipalities } from "@/lib/programmatic/holidays/data";
import { GUIDES } from "@/lib/programmatic/holidays/links";
import { esName } from "@/lib/programmatic/holidays/names";
import { hubPath, municipalityPath } from "@/lib/programmatic/holidays/paths";
import { dayMonthYear } from "@/lib/programmatic/holidays/format";
import { REGIONS } from "@/lib/programmatic/holidays/boe-2027";
import { citiesOf, lineCitiesOf } from "@/lib/programmatic/spain-2027/cities";
import { communityGridDays } from "@/lib/programmatic/spain-2027/year-grid";
import { communityGridCopy } from "@/lib/programmatic/spain-2027/year-grid-copy";
import { CATALAN_CITIES } from "@/lib/programmatic/spain-2027/cities-data";
import { cityListLine } from "@/lib/programmatic/spain-2027/city-copy";
import {
  COMMON_DATES,
  YEAR,
  commonRows,
  commonWorkingDays,
  communityDays,
  communityRuns,
  communityRunsWithLocal,
  communityWorkingDays,
  dayCount,
  monthRows,
  ownDays,
  runSummary,
  spainRuns,
  variableDates,
} from "@/lib/programmatic/spain-2027/calendar";
import { COMMUNITIES_AZ, names, type CommunityNames } from "@/lib/programmatic/spain-2027/communities";
import {
  BOE_LEGEND,
  BRIDGES,
  HUB,
  KIND_LABEL,
  boeLine,
  communityFaq,
  communityH1,
  communityLead,
  compactDates,
  dayName,
  decreeLine,
  everywhereFree,
  hubFaq,
  hubLead,
  localStatusLine,
  monthName,
  notKeptLine,
  rangeWords,
  regionsWords,
  runLine,
  shortWeekdayDate,
  weekdayDate,
  weekendLine,
  whereElse,
} from "@/lib/programmatic/spain-2027/copy";
import { mainElsewhere, regionsWithMainElsewhere } from "@/lib/programmatic/spain-2027/main-urls";
import { cityPath, communityPath, spainBridgesPath, spainHubPath } from "@/lib/programmatic/spain-2027/paths";
import { BOE_REF, SOURCES, SOURCES_READ_ON, latestReading, type OfficialText } from "@/lib/programmatic/spain-2027/sources";

import { DayDateLink, SpainDayIndex } from "./days";
import { DecemberBridgeLine } from "./DecemberBridgeLine";
import { YEAR_GRID_ID, YearGrid } from "./YearGrid";

/** The Spain-wide 2027 pages (Spanish only), all server-rendered from the BOE table and `sources.ts`. */

const COMPUTED_NOTE =
  "Calculado por CatalunyaInfo a partir de los festivos del BOE, para una semana de lunes a viernes. No incluye los festivos locales de cada municipio ni turnos o convenios propios.";

export function hubCrumbs(): Crumb[] {
  return [
    { label: getMessages("es").common.home, href: "/es/" },
    { label: HUB.breadcrumb, href: spainHubPath() },
  ];
}

export function communityCrumbs(c: CommunityNames): Crumb[] {
  return [...hubCrumbs(), { label: c.short, href: communityPath(c) }];
}

export function bridgesCrumbs(): Crumb[] {
  return [...hubCrumbs(), { label: BRIDGES.breadcrumb, href: spainBridgesPath() }];
}

export function Header({ crumbs, h1, lead }: { crumbs: Crumb[]; h1: string; lead?: string }) {
  return (
    <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
      <div className="ci-shell py-5 md:py-8 lg:py-12">
        <Breadcrumbs items={crumbs} locale="es" />
        <h1 className="ci-measure">{h1}</h1>
        {lead ? <p className="ci-measure mt-4 text-lg text-[var(--color-ink-soft)]">{lead}</p> : null}
        <ShareBar locale="es" path={crumbPath(crumbs)} title={h1} contentType="holidays_2027" />
      </div>
    </header>
  );
}

// The Spanish edition: the policy line in Spanish (pages-intl.tsx has its own list for ca/en).
export function SourceList({ items, title = "Fuentes oficiales" }: { items: (OfficialText | null | undefined)[]; title?: string }) {
  const locale = "es";
  const shown = items.filter((i): i is OfficialText => Boolean(i)).filter((item, i, all) => all.findIndex((x) => x.url === item.url) === i);
  return (
    <section className="ci-measure mt-12" aria-labelledby="ci-es27-sources">
      <h2 id="ci-es27-sources" className="font-sans text-base font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-xs text-[var(--color-muted)]">
        <time dateTime={SOURCES_READ_ON}>Leídas el {dayMonthYear(SOURCES_READ_ON, "es")} en los boletines oficiales.</time>
      </p>
      <ol className="ci-sources mt-3">
        {shown.map((item) => (
          <li key={item.url}>
            <span>
              <a href={item.url} rel="noopener nofollow" target="_blank">
                {item.title}
              </a>
              <span className="text-[var(--color-muted)]"> — {item.ref}</span>
            </span>
          </li>
        ))}
      </ol>
      <SourcesPolicyLink locale={locale} />
    </section>
  );
}

/** The Catalan cities in scope, by population, with their town page (no page of their own under /2027/). */
function catalanCities() {
  return CATALAN_CITIES.map((row) => ({ row, town: municipalities().find((m) => m.ine === row.ine) ?? null }))
    .filter((x): x is { row: (typeof CATALAN_CITIES)[number]; town: NonNullable<ReturnType<typeof municipalities>[number]> } => x.town !== null)
    .sort((a, b) => b.row.population - a.row.population);
}

/** The community's city pages with their two days (or what is known), most populous first. */
function CityList({ c }: { c: CommunityNames }) {
  if (c.region === "CT") {
    const towns = catalanCities();
    return (
      <>
        <h2 id="ciudades">Festivos locales de las ciudades de Cataluña</h2>
        <p>
          Cada municipio catalán tiene su página con sus 2 fiestas locales, las de {YEAR} en cuanto las aprueba el ayuntamiento o las publica el DOGC.
          Las capitales y las ciudades de más de 50.000 habitantes:
        </p>
        <ul className="grid list-none gap-1 p-0 sm:grid-cols-2">
          {towns.map(({ town }) => (
            <li key={town.ine}>
              <Link href={municipalityPath("es", town.slug)}>Festivos de {esName(town.name)}</Link>
            </li>
          ))}
        </ul>
      </>
    );
  }
  const cities = citiesOf(c.region);
  if (cities.length === 0) return null;
  return (
    <>
      <h2 id="ciudades">Festivos locales {YEAR} por ciudad</h2>
      <p>
        Las fiestas locales de {cities.length === 1 ? "la capital" : `las ${cities.length} ciudades principales`} {c.de}: las de {YEAR} donde ya se han
        publicado y, si no, las de 2026 como referencia. Cada página cita el boletín oficial del que salen.
      </p>
      <div className="ci-table-scroll mt-4">
        <table className="ci-local-table">
          <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
            Capitales de provincia y municipios de más de 50.000 habitantes (INE, 1 de enero de 2025).
          </caption>
          <thead>
            <tr>
              <th scope="col">Ciudad</th>
              <th scope="col">Fiestas locales {YEAR}</th>
            </tr>
          </thead>
          <tbody>
            {cities.map((city) => (
              <tr key={city.slug}>
                <th scope="row" className="font-normal">
                  <Link href={cityPath(city)}>{city.name}</Link>
                </th>
                <td>{cityListLine(city)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/**
 * Right under the community's calendar (18 Nov 2026): its most searched city
 * pages with their two days or status (`SEARCHED_CITIES`), and the way to the
 * full list. "festivos <ciudad> 2027" is where the demand is; the full table
 * sits further down the page.
 */
function SearchedCities({ c }: { c: CommunityNames }) {
  const cities = lineCitiesOf(c.region);
  if (cities.length === 0) return null;
  const all = citiesOf(c.region).length;
  return (
    <p data-searched-cities>
      <strong>Festivos locales de {YEAR} por ciudad:</strong>{" "}
      {cities.map((x, i) => (
        <span key={x.slug}>
          {i > 0 ? " · " : ""}
          {/* "Madrid capital": the city where it shares the community's name (1 Dec 2026). */}
          <Link href={cityPath(x)}>{x.name === c.short ? `${x.name} capital` : x.name}</Link> <small className="text-[var(--color-muted)]">({cityListLine(x)})</small>
        </span>
      ))}
      {all > cities.length ? (
        <>
          {" · "}
          <a href="#ciudades">las {all} ciudades</a>
        </>
      ) : null}
      .
    </p>
  );
}

/** The hub's index of every city page, by community. */
function HubCityList() {
  const groups = COMMUNITIES_AZ.map((c) => ({ c, cities: citiesOf(c.region) })).filter((g) => g.cities.length > 0);
  return (
    <>
      <h2 id="ciudades">Festivos locales {YEAR} de las principales ciudades</h2>
      <p>
        Las 2 fiestas locales de {YEAR} de las capitales de provincia y las ciudades de más de 50.000 habitantes (padrón de 2025), cada una con su
        boletín oficial; donde la lista de {YEAR} aún no ha salido, «pendiente» y las de 2026 como referencia. Las ciudades de Cataluña están en sus{" "}
        <Link href={`${communityPath("cataluna")}#ciudades`}>páginas de municipio</Link>; Ceuta y Melilla, en la suya.
      </p>
      {groups.map(({ c, cities }) => (
        <p key={c.slug}>
          <strong>
            <Link href={communityPath(c)}>{c.short}</Link>:
          </strong>{" "}
          {cities.map((city, i) => (
            <span key={city.slug}>
              {i > 0 ? " · " : ""}
              <Link href={cityPath(city)}>{city.name}</Link> <small className="text-[var(--color-muted)]">({cityListLine(city)})</small>
            </span>
          ))}
        </p>
      ))}
    </>
  );
}

/**
 * The family's list of communities. A community whose full calendar is
 * another page (`main-urls.ts`: Catalonia's guide, 24 Nov 2026) gets a link
 * to it with the head anchor under the list.
 */
function CommunityLinks({ exclude }: { exclude?: string }) {
  return (
    <section className="mt-12" aria-labelledby="ci-es27-others">
      <h2 id="ci-es27-others">Calendario laboral {YEAR} de cada comunidad</h2>
      <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {COMMUNITIES_AZ.filter((c) => c.slug !== exclude).map((c) => (
          <li key={c.slug}>
            <Link href={communityPath(c)}>Festivos {YEAR} en {c.short}</Link>{" "}
            <small className="text-[var(--color-muted)]">({dayCount(c.region)})</small>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        <Link href={spainHubPath()}>{HUB.breadcrumb}: festivos comunes y por comunidad</Link>
        {" · "}
        <Link href={spainBridgesPath()}>Puentes {YEAR} en España</Link>
        {regionsWithMainElsewhere().map((r) => {
          const main = mainElsewhere(r, "es")!;
          return (
            <span key={r}>
              {" · "}
              <Link href={main.href}>{main.anchor.charAt(0).toUpperCase() + main.anchor.slice(1)}</Link>
            </span>
          );
        })}
      </p>
    </section>
  );
}

/* ------------------------------------------------------------ Community --- */

export function CommunityPage({ c }: { c: CommunityNames }) {
  const days = communityDays(c.region);
  const runs = communityRuns(c.region);
  const summary = runSummary(runs);
  const s = SOURCES[c.region];
  const own = ownDays(c.region);
  const weekend = weekendLine(c);
  const notKept = notKeptLine(c);
  const faq = communityFaq(c);
  const decree = s.decree;
  const moved = new Map(decree.status === "published" ? decree.moves.map((m) => [m.date, m.replaces] as const) : []);
  const grid = communityGridCopy(c.region, "es");

  return (
    <article>
      <Header crumbs={communityCrumbs(c)} h1={communityH1(c)} />

      <div className="ci-shell py-10">
        <div className="ci-prose">
          {/* Dates first (12 Nov 2026, answer-first layout; docs/SEO_EXPERIMENTS.md): the list is the answer. */}
          <h2 id="festivos" className="mt-0">Los {days.length} festivos de {YEAR} {c.en}</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table ci-stack-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
                Fiestas laborales de {YEAR} {c.en}, como las publica el BOE ({BOE_REF.id}).
              </caption>
              <thead>
                <tr>
                  <th scope="col">Fecha</th>
                  <th scope="col">Festividad</th>
                  <th scope="col">Tipo (BOE)</th>
                  <th scope="col">¿Dónde más?</th>
                </tr>
              </thead>
              <tbody>
                {days.map((d) => (
                  <tr key={`${d.date}-${d.name}`}>
                    <th scope="row" className="font-normal">
                      <DayDateLink iso={d.date}>
                        <time dateTime={d.date}>{weekdayDate(d.date)}</time>
                      </DayDateLink>
                    </th>
                    <td data-label="Festividad">
                      {dayName(d)}
                      {moved.has(d.date) ? ` (traslado del ${weekdayDate(moved.get(d.date)!)}, según el decreto de ${c.city ? "la ciudad" : "la comunidad"})` : ""}
                    </td>
                    <td data-label="Tipo (BOE)">{KIND_LABEL[d.code]}</td>
                    <td data-label="¿Dónde más?">{whereElse(d)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {weekend ? <p>{weekend}</p> : null}
          <SearchedCities c={c} />
          {/* The month-by-month grid further down, printable (1 Dec 2026, plan item 1.7). */}
          <p>
            <a href={`#${YEAR_GRID_ID.es}`}>{grid.link}</a>
          </p>
          {s.boeNote ? (
            <div role="note" className="ci-callout ci-callout-official">
              <p>
                <strong>Nota del BOE:</strong> {s.boeNote}
              </p>
            </div>
          ) : null}
          {s.subRegional ? (
            <>
              <h3>{s.subRegional.title}</h3>
              <ul>
                {s.subRegional.items.map((i) => (
                  <li key={i.place}>
                    {i.place}: {weekdayDate(i.date)} ({i.name})
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <p className="ci-lead">{communityLead(c)}</p>

          <dl className="ci-facts">
            <dt>Festivos {YEAR}</dt>
            <dd>
              {days.length}
              {s.subRegional ? ` en todo el territorio, más 1 ${s.subRegional.unit}` : ""} ({compactDates(days.map((d) => d.date))})
            </dd>
            <dt>Propios de {c.city ? "la ciudad" : "la comunidad"} o no comunes</dt>
            <dd>{own.length}</dd>
            <dt>Fines de semana largos sin vacaciones</dt>
            <dd>
              {summary.free} <small>(calculado)</small>
            </dd>
            <dt>Festivos locales {YEAR}</dt>
            <dd>{s.local.status === "published" ? "Publicados" : s.local.status === "partial" ? "Publicados en parte" : "Pendientes de publicar"}</dd>
          </dl>

          <AdSlot kind="top" locale="es" path={crumbPath(communityCrumbs(c))} />
          <h2 id="diferencias">Qué cambia respecto al resto de España</h2>
          <p>
            Son festivo en toda España en {YEAR}: {commonRows().map((r) => `${r.name} (${weekdayDate(r.date)})`).join(", ")}.
          </p>
          <p>
            {own.length > 0
              ? `${c.Full} ${c.plural ? "añaden" : "añade"} ${own.length === 1 ? "este" : `estos ${own.length}`}: ${own.map((d) => `${dayName(d)}, ${weekdayDate(d.date)} (${whereElse(d).charAt(0).toLowerCase()}${whereElse(d).slice(1)})`).join("; ")}.`
              : `${c.Full} no ${c.plural ? "tienen" : "tiene"} festivos distintos de los comunes.`}
          </p>
          {notKept ? <p>{notKept}</p> : null}
          {/* The working-days calculator with this community picked (19 Nov 2026). */}
          <WorkingDaysCommunityLink locale="es" region={c.region} esSlug={c.slug} inPlace={c.en} />
          {/* 24 Nov 2026: the Catalonia guide owns "calendario laboral 2027 cataluña"; this page links it in those words (main-urls.ts). */}
          {c.region === "CT" ? (
            <p>
              Si buscas el <Link href={mainElsewhere("CT", "es")!.href}>calendario laboral 2027 de Cataluña</Link> con el PDF oficial, los festivos locales
              pendientes de la orden del DOGC, Semana Santa y los puentes mes a mes, está en su guía.
            </p>
          ) : null}

          <h2 id="puentes">Puentes y fines de semana largos de {YEAR} {c.en}</h2>
          <p>
            {summary.free} sin gastar vacaciones, {summary.oneDay} con 1 día de vacaciones y {summary.twoDays} con 2.
          </p>
          <ul>
            {runs.map((r) => (
              <li key={`${r.from}-${r.to}-${r.take.join()}`}>{runLine(r)}</li>
            ))}
          </ul>
          <p className="text-sm text-[var(--color-muted)]">{COMPUTED_NOTE}</p>
          <DecemberBridgeLine locale="es" region={c.region} inPlace={c.en} />

          <h2 id="locales">Festivos locales de {YEAR} {c.en}</h2>
          <p>
            Cada municipio tiene además hasta 2 festivos locales. {s.local.how}{" "}
            <a href={s.local.bulletinUrl} rel="noopener nofollow" target="_blank">
              {s.local.bulletinName}
            </a>
            .
          </p>
          <p>
            <strong>Estado:</strong> {localStatusLine(c, s.local)}{" "}
            {s.local.status === "published" && s.local.y2027 ? (
              <a href={s.local.y2027.url} rel="noopener nofollow" target="_blank">
                Ver la lista oficial de {YEAR}
              </a>
            ) : s.local.y2026 ? (
              <a href={s.local.y2026.url} rel="noopener nofollow" target="_blank">
                Ver la lista de 2026
              </a>
            ) : null}
          </p>
          {s.local.parts?.length ? (
            <ul>
              {s.local.parts.map((p) => (
                <li key={p.place}>
                  {p.place}:{" "}
                  <a href={p.text.url} rel="noopener nofollow" target="_blank">
                    {p.text.title}
                  </a>{" "}
                  <span className="text-[var(--color-muted)]">({p.text.ref})</span>
                </li>
              ))}
            </ul>
          ) : null}
          {s.local.note && s.local.status !== "partial" ? <p>{s.local.note}</p> : null}
          {s.local.days?.length && s.local.daysScope === "common" ? (
            <>
              <p>
                Uno de los 2 festivos locales es el mismo en toda la comunidad:{" "}
                {s.local.days.map((d) => (
                  <span key={d.date}>
                    <time dateTime={d.date}>{weekdayDate(d.date)}</time> ({d.name})
                  </span>
                ))}
                . Puentes contando también ese día (calculados):
              </p>
              <ul>
                {communityRunsWithLocal(
                  c.region,
                  s.local.days.map((d) => d.date),
                )
                  .filter((r) => s.local.days!.some((d) => d.date >= r.from && d.date <= r.to))
                  .map((r) => (
                    <li key={`${r.from}-${r.to}-${r.take.join()}`}>{runLine(r)}</li>
                  ))}
              </ul>
            </>
          ) : null}
          {s.local.days?.length && s.local.daysScope === "all" ? (
            <>
              <p>
                Las 2 fiestas locales de {c.short} en {YEAR}:{" "}
                {s.local.days.map((d, i) => (
                  <span key={d.date}>
                    {i > 0 ? " y " : ""}
                    <time dateTime={d.date}>{weekdayDate(d.date)}</time> ({d.name})
                  </span>
                ))}
                . Con ellas, {c.short} tiene {days.length + s.local.days.length} festivos en {YEAR}.
              </p>
              <p>Puentes contando también las fiestas locales (calculados):</p>
              <ul>
                {communityRunsWithLocal(
                  c.region,
                  s.local.days.map((d) => d.date),
                ).map((r) => (
                  <li key={`${r.from}-${r.to}-${r.take.join()}`}>{runLine(r)}</li>
                ))}
              </ul>
            </>
          ) : null}
          {s.local.dataset ? (
            <p>
              Datos abiertos:{" "}
              <a href={s.local.dataset.url} rel="noopener nofollow" target="_blank">
                {s.local.dataset.name}
              </a>
              .
            </p>
          ) : null}
          {c.region === "CT" ? (
            <p>
              Festivos de cada municipio catalán: <Link href={hubPath("es")}>festivos locales de los 947 municipios de Cataluña</Link>
              {" · "}
              <Link href={GUIDES.bridges2027.es}>Puentes 2027 en Cataluña, municipio a municipio</Link>
              {" · "}
              <Link href={GUIDES.workCalendar.es}>Calendario laboral 2027 de Cataluña</Link>
              {" · "}
              <Link href={GUIDES.easter2027.es}>Semana Santa 2027 en Cataluña</Link>
              {" · "}
              <Link href={GUIDES.holidayToday.es}>¿Es festivo hoy o mañana en Cataluña?</Link>.
            </p>
          ) : null}

          <CityList c={c} />

          <YearGrid days={communityGridDays(c.region)} locale="es" heading={grid.heading} intro={grid.intro} path={communityPath(c)} workingDays={grid.workingDays} />

          <h2 id="fuente">Fuente y comprobación</h2>
          <p>
            La lista es la del BOE: {BOE_REF.title} ({BOE_REF.ref}), que reúne los calendarios que las 17 comunidades y Ceuta y Melilla enviaron
            al Ministerio de Trabajo.{" "}
            {decreeLine(c)}
          </p>
          {s.decreeNote ? <p>{s.decreeNote}</p> : null}
          {decree.status === "published" && decree.quotes.length > 0 ? (
            <ul>
              {decree.quotes.map((q) => (
                <li key={q}>«{q}»</li>
              ))}
            </ul>
          ) : null}

          <h2 id="preguntas">Preguntas frecuentes</h2>
          {faq.map((item) => (
            <section key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </section>
          ))}
        </div>

        <CommunityLinks exclude={c.slug} />

        <SourceList
          items={[
            BOE_REF,
            decree.status === "published" ? decree.text : null,
            s.local.y2027 && s.local.y2027.url !== (decree.status === "published" ? decree.text.url : "") ? s.local.y2027 : null,
            ...(s.local.parts ?? []).map((p) => p.text),
            s.local.y2026,
            ...(s.extraSources ?? []),
          ]}
        />
        <ShareBar locale="es" path={crumbPath(communityCrumbs(c))} title={communityH1(c)} contentType="holidays_2027" variant="full" />
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ Hub --- */

export function SpainHubPage() {
  const variable = variableDates();
  const free = everywhereFree();
  const months = monthRows();
  const faq = hubFaq();
  return (
    <article>
      <Header crumbs={hubCrumbs()} h1={HUB.h1} />

      <div className="ci-shell py-10">
        <div className="ci-prose">
          {/* Dates first (12 Nov 2026, answer-first layout; docs/SEO_EXPERIMENTS.md): the list is the answer. */}
          <h2 id="comunes" className="mt-0">Los {COMMON_DATES.length} festivos comunes a toda España en {YEAR}</h2>
          <ul>
            {commonRows().map((r) => (
              <li key={r.date}>
                {weekdayDate(r.date)}: {r.name}
              </li>
            ))}
          </ul>
          {/* The official text and its PDF, under the answer (24 Nov 2026: "calendario laboral 2027 pdf", "boe festivos 2027"). */}
          <p>
            Fuente:{" "}
            <a href={BOE_REF.url} rel="noopener nofollow" target="_blank">
              {boeLine()}
            </a>
            .{" "}
            <a href={BOE_REF.pdf} rel="noopener nofollow" target="_blank">
              Calendario laboral {YEAR} oficial en PDF (BOE)
            </a>
            . En esta página: <a href="#meses">mes a mes</a>, <a href="#comunidades">por comunidad</a>, <a href="#puentes">puentes</a>,{" "}
            <a href="#ciudades">festivos locales por ciudad</a> y <a href="#preguntas">preguntas frecuentes</a>.
          </p>

          {/* Google's "Add to favorites" line after the answer and its source (plan 14.1); the lead stands between it and the ad box. */}
          <PreferredSource locale="es" />

          <p className="ci-lead">{hubLead()}</p>

          <AdSlot kind="top" locale="es" path={crumbPath(hubCrumbs())} />
          <h2 id="meses">Calendario laboral {YEAR} mes a mes: festivos y días laborables</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table ci-stack-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
                Días laborables: de lunes a viernes sin los {COMMON_DATES.length} festivos comunes. Cada comunidad resta además sus festivos propios y
                cada municipio hasta 2 locales. Cálculo de CatalunyaInfo sobre la tabla del BOE.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Mes</th>
                  <th scope="col">Festivo en toda España</th>
                  <th scope="col">Festivo solo en algunas comunidades</th>
                  <th scope="col">Días laborables</th>
                </tr>
              </thead>
              <tbody>
                {months.map((m) => (
                  <tr key={m.month}>
                    <th scope="row" className="font-normal">
                      {monthName(m.month)}
                    </th>
                    <td data-label="En toda España">
                      {m.common.length === 0
                        ? "Ninguno"
                        : m.common.map((r, i) => (
                            <span key={r.date}>
                              {i > 0 ? "; " : ""}
                              <DayDateLink iso={r.date}>
                                <time dateTime={r.date}>{shortWeekdayDate(r.date)}</time>
                              </DayDateLink>{" "}
                              ({r.name})
                            </span>
                          ))}
                    </td>
                    <td data-label="Solo en algunas">
                      {m.variable.length === 0
                        ? "Ninguno"
                        : m.variable.map((v, i) => (
                            <span key={v.date}>
                              {i > 0 ? "; " : ""}
                              <DayDateLink iso={v.date}>
                                <time dateTime={v.date}>{shortWeekdayDate(v.date)}</time>
                              </DayDateLink>{" "}
                              ({regionsWords(v.regions)})
                            </span>
                          ))}
                    </td>
                    <td data-label="Días laborables">{m.workingDays}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">{YEAR}</th>
                  <td data-label="En toda España">{COMMON_DATES.length} festivos</td>
                  <td data-label="Solo en algunas">{variable.length} fechas</td>
                  <td data-label="Días laborables">{commonWorkingDays()}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <h2 id="comunidades">Festivos {YEAR} por comunidad autónoma</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table ci-stack-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
                Días que cada comunidad y ciudad añade a los {COMMON_DATES.length} comunes, según el BOE. Días laborables: de lunes a viernes sin
                los festivos de la comunidad, antes de restar los locales y los insulares (cálculo de CatalunyaInfo).
              </caption>
              <thead>
                <tr>
                  <th scope="col">Comunidad</th>
                  <th scope="col">Festivos</th>
                  <th scope="col">Además de los comunes</th>
                  <th scope="col">Días laborables</th>
                  <th scope="col">Festivos locales {YEAR}</th>
                </tr>
              </thead>
              <tbody>
                {COMMUNITIES_AZ.map((c) => {
                  const s = SOURCES[c.region];
                  return (
                    <tr key={c.slug}>
                      <th scope="row" className="font-normal">
                        <Link href={communityPath(c)}>{c.short}</Link>
                      </th>
                      <td data-label="Festivos">
                        {dayCount(c.region)}
                        {s.subRegional ? ` + 1 ${s.subRegional.unit}` : ""}
                      </td>
                      <td data-label="Propios">{ownDays(c.region).map((d) => `${d.replaces ? "traslado de la Asunción" : d.name} (${compactDates([d.date])})`).join("; ")}</td>
                      <td data-label="Días laborables">{communityWorkingDays(c.region)}</td>
                      <td data-label={`Locales ${YEAR}`}>{s.local.status === "published" ? "Publicados" : s.local.status === "partial" ? "En parte" : "Pendientes"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* The communities whose full calendar is another page (main-urls.ts): the link with the head anchor. */}
          {regionsWithMainElsewhere().map((r) => {
            const main = mainElsewhere(r, "es")!;
            return (
              <p key={r}>
                {names(r).Full}: los festivos locales de cada municipio, los puentes y los días laborables de cada mes están en el{" "}
                <Link href={main.href}>{main.anchor}</Link>.
              </p>
            );
          })}

          <h2 id="variables">Festivos que cambian según la comunidad</h2>
          <ul>
            {variable.map((v) => (
              <li key={v.date}>
                <strong>{weekdayDate(v.date)}</strong> ({v.rows.map((r) => r.name).join(" / ")}): {regionsWords(v.regions)}.
              </li>
            ))}
          </ul>
          <p>
            Tipos de fiesta según el BOE: {Object.entries(BOE_LEGEND).map(([code, label]) => `${code} ${label}`).join("; ")}.
          </p>

          <SpainDayIndex />

          <h2 id="puentes">Puentes de {YEAR} en toda España</h2>
          <p>
            Sin gastar vacaciones y en todas las comunidades: {free.map((r) => rangeWords(r.from, r.to)).join("; ")}. La Semana Santa da al menos
            4 días seguidos en todas partes; el resto de puentes depende de cada comunidad. Los festivos, las vacaciones escolares y los puentes de
            la Semana Santa de 2027 en Cataluña, en <Link href={GUIDES.easter2027.es}>Semana Santa 2027 en Cataluña</Link>.{" "}
            <Link href={spainBridgesPath()}>Puentes {YEAR} en España, comunidad por comunidad</Link>.
          </p>
          <p className="text-sm text-[var(--color-muted)]">{COMPUTED_NOTE}</p>
          <DecemberBridgeLine locale="es" />

          <h2 id="locales">Festivos locales de {YEAR}</h2>
          <p>
            Además de los días del BOE, cada municipio tiene hasta 2 festivos locales, que publica cada comunidad en su boletín (o, en Castilla y
            León y el País Vasco, los boletines de cada provincia). Estado a {dayMonthYear(latestReading(), "es")}:
          </p>
          <ul>
            {COMMUNITIES_AZ.map((c) => {
              const s = SOURCES[c.region];
              return (
                <li key={c.slug}>
                  <Link href={`${communityPath(c)}#locales`}>{c.short}</Link>: {localStatusLine(c, s.local)}
                </li>
              );
            })}
          </ul>

          <HubCityList />
          <p>
            Para llevarlo en el móvil: la página de cada ciudad ofrece sus festivos de {YEAR} como calendario .ics, para Google Calendar, Apple u
            Outlook.
          </p>
          <LeaveHubLink locale="es" />
          <WorkingDaysHubLink locale="es" />
          <CalculatorsHubLink locale="es" />
          <WidgetHubLink locale="es" />

          <h2 id="preguntas">Preguntas frecuentes</h2>
          {faq.map((item) => (
            <section key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </section>
          ))}
        </div>

        <CommunityLinks />

        <SourceList items={[BOE_REF]} />
        <ShareBar locale="es" path={crumbPath(hubCrumbs())} title={HUB.h1} contentType="holidays_2027" variant="full" />
      </div>
    </article>
  );
}

/* -------------------------------------------------------------- Bridges --- */

export function SpainBridgesPage() {
  const runs = spainRuns();
  const free = everywhereFree();
  return (
    <article>
      <Header
        crumbs={bridgesCrumbs()}
        h1={BRIDGES.h1}
        lead={`Sin gastar vacaciones, en ${YEAR} hay ${free.length} fines de semana largos en toda España: ${free.map((r) => rangeWords(r.from, r.to)).join("; ")}. El resto de puentes depende de la comunidad: aquí están todos, con los días de vacaciones que piden.`}
      />

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <p className="text-sm text-[var(--color-muted)]">{COMPUTED_NOTE}</p>
          <LeaveHubLink locale="es" />

          <h2 id="todos">Todos los puentes de {YEAR}, y dónde</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table ci-stack-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
                Fines de semana largos y puentes de {YEAR} calculados con los festivos del BOE de cada comunidad.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Fechas</th>
                  <th scope="col">Días seguidos</th>
                  <th scope="col">Vacaciones</th>
                  <th scope="col">Festivo</th>
                  <th scope="col">Dónde</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={`${r.from}-${r.to}-${r.take.join()}`}>
                    <th scope="row" className="font-normal">
                      {rangeWords(r.from, r.to).replace(/^del /, "")}
                    </th>
                    <td data-label="Días seguidos">{r.days}</td>
                    <td data-label="Vacaciones">{r.take.length === 0 ? "Ninguna" : r.take.map((t) => weekdayDate(t)).join(", ")}</td>
                    <td data-label="Festivo">{r.holidays.map((h) => h.name).join(", ")}</td>
                    <td data-label="Dónde">
                      {r.regions.length === REGIONS.length ? (
                        "Toda España"
                      ) : r.regions.length >= 15 ? (
                        <>
                          Toda España salvo{" "}
                          {REGIONS.filter((x) => !r.regions.includes(x)).map((region, i) => (
                            <span key={region}>
                              {i > 0 ? ", " : ""}
                              <Link href={communityPath(names(region))}>{names(region).short}</Link>
                            </span>
                          ))}
                        </>
                      ) : (
                        r.regions.map((region, i) => (
                          <span key={region}>
                            {i > 0 ? ", " : ""}
                            <Link href={communityPath(names(region))}>{names(region).short}</Link>
                          </span>
                        ))
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* No ad box on the bridges page (28 Nov 2026 audit): its body is a table with a link per community and a
              list of community links, so no place in it is away from links. */}
          <h2 id="por-comunidad">Fines de semana largos sin vacaciones, por comunidad</h2>
          <ul>
            {COMMUNITIES_AZ.map((c) => {
              const mine = communityRuns(c.region).filter((r) => r.take.length === 0);
              return (
                <li key={c.slug}>
                  <Link href={`${communityPath(c)}#puentes`}>{c.short}</Link>: {mine.length} ({mine.map((r) => rangeWords(r.from, r.to).replace(/^del /, "")).join("; ")})
                </li>
              );
            })}
          </ul>
          {/* Catalan readers (25 Nov 2026): their own guide, with the towns' local days and the leave to book. */}
          <p data-catalonia-bridges>
            ¿Vives en Cataluña? Con los 12 festivos de la Orden EMT/52/2026, las fiestas locales de las grandes ciudades y los días de vacaciones que
            hay que pedir, los puentes están en <Link href={GUIDES.bridges2027.es}>puentes 2027 en Cataluña</Link>.
          </p>
        </div>

        <CommunityLinks />

        <SourceList items={[BOE_REF]} />
        <ShareBar locale="es" path={crumbPath(bridgesCrumbs())} title={BRIDGES.h1} contentType="holidays_2027" variant="full" />
      </div>
    </article>
  );
}
