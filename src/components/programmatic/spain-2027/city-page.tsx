import { AdSlot } from "@/components/AdSlot";
import Link from "next/link";

import { NextStep } from "@/components/NextStep";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import type { Crumb } from "@/components/Breadcrumbs";
import { WidgetPlaceLink } from "@/components/programmatic/embed-2027/WidgetLink";
import { LeavePlaceLink } from "@/components/programmatic/leave-2027/LeaveLink";
import { WorkingDaysPlaceLink } from "@/components/programmatic/working-days/WorkingDaysLink";
import { CalendarSubscribe } from "@/components/programmatic/ics/CalendarSubscribe";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { cityNextPath } from "@/lib/engagement/next-path";
import { dayMonthYear } from "@/lib/programmatic/holidays/format";
import { YEAR } from "@/lib/programmatic/spain-2027/calendar";
import { INE_POPULATION, ineTableUrl, type LocalDay } from "@/lib/programmatic/spain-2027/cities-data";
import {
  citiesOf,
  cityCalendar,
  cityReadOn,
  cityRuns,
  commonLocalDays,
  holidayCount,
  isZoned,
  islandDay,
  local2027,
  localDays,
  localRuns,
  sharedWith,
  similarCities,
  weekendLocalDays,
  type City,
  type CityDayKind,
} from "@/lib/programmatic/spain-2027/cities";
import {
  cityAnswer,
  cityFaq,
  cityH1,
  cityLayerLines,
  cityLead,
  cityListLine,
  councilSentence,
  councilShort,
  localName,
  planWords,
  population,
} from "@/lib/programmatic/spain-2027/city-copy";
import { KIND_LABEL, compactDates, dayName, runLine, weekdayDate } from "@/lib/programmatic/spain-2027/copy";
import { cityPath, communityPath, spainBridgesPath, spainHubPath } from "@/lib/programmatic/spain-2027/paths";
import { BOE_REF, SOURCES } from "@/lib/programmatic/spain-2027/sources";

import { cityGridDays } from "@/lib/programmatic/spain-2027/year-grid";
import { cityGridCopy } from "@/lib/programmatic/spain-2027/year-grid-copy";
import { top3Compare, top3CompareCopy, type CityCompare } from "@/lib/programmatic/spain-2027/top3-compare";
import { renderInline } from "@/lib/content/inline";

import { isLowDemandPath } from "@/lib/seo/low-demand";
import { bodyFrozen, cityWorkingDays, provinceCities } from "@/lib/programmatic/spain-2027/city-today";

import { CityGlance } from "./CityGlance";
import { CityToday, ProvinceCitiesLine } from "./CityToday";
import { DayDateLink } from "./days";
import { Header, SourceList, communityCrumbs } from "./pages";
import { YEAR_GRID_ID, YearGrid } from "./YearGrid";

/** One city's 2027 page (Spanish only): its local days with their source, the full calendar, the bridges, the FAQ. */

const CITY_COMPUTED_NOTE =
  "Calculado por CatalunyaInfo con los festivos del BOE y las fiestas locales del boletín citado, para una semana de lunes a viernes. No incluye turnos ni convenios propios.";

export function cityCrumbs(c: City): Crumb[] {
  return [...communityCrumbs(c.community), { label: c.name, href: cityPath(c) }];
}

const KIND: Record<CityDayKind, string> = {
  national: KIND_LABEL["*"],
  "national-kept": KIND_LABEL["**"],
  regional: KIND_LABEL["***"],
  island: "Fiesta insular",
  local: "Fiesta local",
};

function DaysTable({ days, caption }: { days: LocalDay[]; caption: string }) {
  return (
    <div className="ci-table-scroll mt-4">
      <table className="ci-local-table">
        <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Fiesta</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <th scope="row" className="font-normal">
                <time dateTime={d.date}>{weekdayDate(d.date)}</time>
              </th>
              <td>
                {localName(d)}
                {d.note ? <small className="text-[var(--color-muted)]"> ({d.note})</small> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Top3Compare({ c, x }: { c: City; x: CityCompare }) {
  const t = top3CompareCopy(c, x);
  return (
    <section aria-labelledby="laborables-2026-2027">
      <h2 id="laborables-2026-2027">{t.heading}</h2>
      <p>{renderInline(t.answer)}</p>
      <div className="ci-table-scroll mt-4">
        <table className="ci-local-table">
          <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{t.caption}</caption>
          <thead>
            <tr>
              {t.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r[0]}>
                <th scope="row" className="font-normal">
                  {r[0]}
                </th>
                <td>{r[1]}</td>
                <td>{r[2]}</td>
                <td>{r[3]}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{t.total[0]}</th>
              <td>{t.total[1]}</td>
              <td>
                <strong>{t.total[2]}</strong>
              </td>
              <td>{t.total[3]}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p>{t.local}</p>
      <p className="text-sm text-[var(--color-muted)]">{t.note}</p>
    </section>
  );
}

export function CityPage({ c }: { c: City }) {
  const list = local2027(c);
  const days = localDays(c);
  const calendar = cityCalendar(c);
  const runs = cityRuns(c);
  const mine = new Set(localRuns(c).map((r) => `${r.from}|${r.to}|${r.take.join()}`));
  const island = islandDay(c);
  const faq = cityFaq(c);
  const s = SOURCES[c.region];
  const neighbours = citiesOf(c.region).filter((x) => x.slug !== c.slug);
  const similar = similarCities(c, neighbours.length, () => true);
  const near = neighbours.filter((x) => x.province === c.province);
  const nearGroups =
    near.length && near.length < neighbours.length
      ? [
          { label: `En la provincia de ${c.province}`, cities: near },
          { label: `En el resto ${c.community.de}`, cities: neighbours.filter((x) => x.province !== c.province) },
        ]
      : neighbours.length
        ? [{ label: null, cities: neighbours }]
        : [];
  const weekend = weekendLocalDays(c);
  const common = commonLocalDays(c);
  const answer = cityAnswer(c);
  const layers = cityLayerLines(c);
  const grid = cityGridCopy(c, "es");
  const top3 = top3Compare(c);
  // Lot 37C (3 Dec 2026): the live box, the year's working days and the province line; the P1/P2 portfolio pages
  // keep their 2 Dec body until the read window closes (city-today.ts).
  const frozen = bodyFrozen(cityPath(c), todayInCatalonia());
  const workingDays = frozen ? null : cityWorkingDays(c);
  const provinceLine = frozen ? [] : provinceCities(c, (x) => !isLowDemandPath(cityPath(x)));

  return (
    <article>
      <Header crumbs={cityCrumbs(c)} h1={cityH1(c)} />

      <div className="ci-shell py-10">
        <div className="ci-prose">
          {/* The two local days (or their status) in one sentence, then the full list (13 Nov 2026). */}
          <p className="mt-0" data-answer>
            <strong>{answer.strong}</strong>
            {answer.rest}
          </p>
          {/* Count, local days or their pending status, feed link: one glance (26 Nov 2026, docs/SEO_EXPERIMENTS.md). */}
          <CityGlance c={c} locale="es" />
          {/* Every 2027 day by who fixes it, each layer with its text and date (18 Nov 2026). */}
          <ul className="mt-3" data-layers aria-label={`Festivos de ${YEAR} en ${c.name}, por origen`}>
            {layers.map((l) => (
              <li key={l.id}>
                <strong>{l.label}:</strong> {l.days}. <small className="text-[var(--color-muted)]">({l.source})</small>
              </li>
            ))}
          </ul>
          {/* Dates first (12 Nov 2026, answer-first layout; docs/SEO_EXPERIMENTS.md): the list is the answer. */}
          <AdSlot kind="top" locale="es" path={crumbPath(cityCrumbs(c))} />
          <h2 id="calendario">Calendario laboral {YEAR} de {c.name}</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
                Festivos de {YEAR} en {c.name}: los nacionales y autonómicos del BOE ({BOE_REF.id})
                {island ? `, la fiesta insular de ${island.place}` : ""}
                {list ? " y las fiestas locales" : common.length ? " y la fiesta local común a toda la comunidad" : ""}.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Fecha</th>
                  <th scope="col">Festividad</th>
                  <th scope="col">Tipo</th>
                </tr>
              </thead>
              <tbody>
                {calendar.map((d) => (
                  <tr key={`${d.date}-${d.kind}`}>
                    <th scope="row" className="font-normal">
                      {/* "¿Es festivo el 19 de marzo de 2027?" for all Spain (1 Dec 2026, plan item 1.6). */}
                      <DayDateLink iso={d.date}>
                        <time dateTime={d.date}>{weekdayDate(d.date)}</time>
                      </DayDateLink>
                    </th>
                    <td>{d.kind === "local" ? localName(d) : d.name ? dayName({ name: d.name, replaces: d.replaces ?? null }) : ""}</td>
                    <td>{KIND[d.kind]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Top-3 portfolio P1/P2 (2 Dec 2026, config/top3-portfolio.json): working days 2027 vs 2026, two treatment
              cities only (top3-compare.ts); every other city, the controls included, renders nothing here. */}
          {top3 ? <Top3Compare c={c} x={top3} /> : null}
          {!list ? (
            <p>
              {common.length ? `Falta la fiesta local propia de ${c.name} en ${YEAR}` : `Faltan las 2 fiestas locales de ${c.name} en ${YEAR}`}, que se añadirá{common.length ? "" : "n"} cuando se publique{common.length ? "" : "n"}.
            </p>
          ) : null}
          {/* Lot 37C: other cities of the province with their days, then "is today a holiday here, and the next one". */}
          <ProvinceCitiesLine c={c} cities={provinceLine} locale="es" />
          {frozen ? null : <CityToday c={c} locale="es" />}
          <LeavePlaceLink locale="es" placeId={`${c.community.slug}/${c.slug}`} place={c.name} />
          {/* The working-days calculator, with this place picked. */}
          <WorkingDaysPlaceLink locale="es" placeId={`${c.community.slug}/${c.slug}`} place={c.name} />
          <WidgetPlaceLink locale="es" place={{ kind: "city", c }} />
          {/* The city's confirmed 2027 holidays as a calendar feed (.ics). */}
          <CalendarSubscribe locale="es" place={{ kind: "city", c }} />
          {/* The month-by-month grid further down, printable (1 Dec 2026, plan item 1.7). */}
          <p>
            <a href={`#${YEAR_GRID_ID.es}`}>{grid.link}</a>
          </p>

          <p className="ci-lead">{cityLead(c)}</p>

          <dl className="ci-facts">
            <dt>Fiestas locales {YEAR}</dt>
            <dd>{list ? cityListLine(c) : common.length ? `${compactDates(common.map((d) => d.date))} (común); la otra, sin publicar` : "Aún sin publicar"}</dd>
            <dt>Festivos {YEAR} en total</dt>
            <dd>{list ? holidayCount(c) : `${holidayCount(c)} + ${2 - common.length} ${common.length === 1 ? "local pendiente" : "locales pendientes"}`}</dd>
            {workingDays !== null ? (
              <>
                <dt>Días laborables {YEAR}</dt>
                <dd>
                  {workingDays} <small>(de lunes a viernes, sin festivos)</small>
                </dd>
              </>
            ) : null}
            <dt>Comunidad</dt>
            <dd>
              <Link href={communityPath(c.community)}>{c.community.short}</Link>
            </dd>
            <dt>Población</dt>
            <dd>
              {population(c)} <small>(INE, {dayMonthYear(INE_POPULATION.asOf, "es")})</small>
            </dd>
          </dl>

          {/* 1 Dec 2026 (plan 9.1, 14-day test; lib/engagement/next-path.ts): the next 2027 holiday's day page, a strike
              coming up, another city of the community, the electricity price. After the facts, far from the top ad. */}
          <NextStep step={cityNextPath(c, "es", cityPath(c), todayInCatalonia())} locale="es" />

          {list ? (
            <>
              <h2 id="locales">
                {isZoned(c) ? `Las fiestas locales de ${c.name} en ${YEAR}, por zonas` : `Las 2 fiestas locales de ${c.name} en ${YEAR}`}
              </h2>
              <DaysTable
                days={days}
                caption={
                  isZoned(c) ? `${list.mainArea ?? c.name}, según el ${councilShort(c) ?? list.source.ref}.` : `Fiestas locales de ${c.name}, según el ${councilShort(c) ?? list.source.ref}.`
                }
              />
              {(list.zones ?? []).map((z) => (
                <DaysTable key={z.place} days={z.days} caption={`${z.place}, según el mismo texto.`} />
              ))}
              <ul>
                {days.map((d) => {
                  const others = sharedWith(c, d.date);
                  return (
                    <li key={d.date}>
                      {weekdayDate(d.date)}: {planWords(c, d)}.
                      {others.length ? (
                        <>
                          {" "}
                          También es fiesta local en{" "}
                          {others.map((x, i) => (
                            <span key={x.slug}>
                              {i > 0 ? (i === others.length - 1 ? " y " : ", ") : ""}
                              <Link href={cityPath(x)}>{x.name}</Link>
                            </span>
                          ))}
                          .
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {weekend.length ? (
                <p>
                  {weekend.length === 1 ? "Una de las dos cae" : "Las dos caen"} en fin de semana ({weekend.map((d) => weekdayDate(d.date)).join(", ")}): para quien
                  trabaja de lunes a viernes, {weekend.length === 1 ? "no añade un día libre" : "no añaden días libres"}.
                </p>
              ) : null}
              <p>
                Fuente:{" "}
                <a href={list.source.url} rel="noopener nofollow" target="_blank">
                  {list.source.title}
                </a>{" "}
                ({list.source.ref}).{" "}
                {councilSentence(c)
                  ? `${councilSentence(c)} ${s.local.how} ${s.local.bulletinName}; cuando salga la lista, esta página pasa a citarla.`
                  : list.days.some((d) => d.name === null)
                    ? "El boletín da las fechas sin el nombre de la fiesta."
                    : ""}
              </p>
            </>
          ) : (
            <>
              {/* The city in the heading (20 Nov 2026): "festivos locales <ciudad> 2027" is the query. */}
              <h2 id="locales">
                Fiestas locales de {c.name} en {YEAR}: aún no publicadas
              </h2>
              <p>
                {s.local.how}{" "}
                <a href={s.local.bulletinUrl} rel="noopener nofollow" target="_blank">
                  {s.local.bulletinName}
                </a>
                .{" "}
                {c.status2027 === "missing"
                  ? `${c.note ?? ""} Si el ayuntamiento las comunica más tarde, se publicarán en ese mismo boletín.`
                  : s.local.y2026
                    ? `La lista de 2026 salió el ${dayMonthYear(s.local.y2026.date, "es")} (${s.local.y2026.ref}).`
                    : ""}
                {s.local.checked && c.status2027 === "pending"
                  ? ` La de ${YEAR} no está en ningún número publicado hasta el ${s.local.checked.through} (consultados el ${dayMonthYear(s.local.checked.date, "es")}).`
                  : ""}
              </p>
              {c.local2026 ? (
                <>
                  <h3>Las fiestas locales de 2026 (solo como referencia)</h3>
                  <DaysTable days={c.local2026.days} caption={`Fiestas locales de ${c.name} en 2026, no en ${YEAR}.`} />
                  <p>
                    Fuente de 2026:{" "}
                    <a href={c.local2026.source.url} rel="noopener nofollow" target="_blank">
                      {c.local2026.source.title}
                    </a>{" "}
                    ({c.local2026.source.ref}).
                  </p>
                </>
              ) : null}
            </>
          )}

          <h2 id="puentes">Puentes de {YEAR} en {c.name}</h2>
          <p>
            {list
              ? `Contando las fiestas locales, ${runs.filter((r) => r.take.length === 0).length} fines de semana largos sin vacaciones y ${runs.filter((r) => r.take.length > 0).length} puentes que piden días de vacaciones. Los que dependen de las fiestas locales van marcados.`
              : `Con los festivos ya oficiales (sin las fiestas locales pendientes), ${runs.filter((r) => r.take.length === 0).length} fines de semana largos sin vacaciones y ${runs.filter((r) => r.take.length > 0).length} puentes que piden días de vacaciones.`}
          </p>
          <ul>
            {runs.map((r) => (
              <li key={`${r.from}-${r.to}-${r.take.join()}`}>
                {runLine(r)}
                {mine.has(`${r.from}|${r.to}|${r.take.join()}`) ? <strong> (fiesta local)</strong> : null}
              </li>
            ))}
          </ul>
          <p className="text-sm text-[var(--color-muted)]">{councilShort(c) ? CITY_COMPUTED_NOTE.replace("del boletín citado", "del acuerdo municipal citado") : CITY_COMPUTED_NOTE}</p>
          <p>
            <Link href={`${communityPath(c.community)}#puentes`}>Puentes de {YEAR} {c.community.en}</Link>
            {" · "}
            <Link href={spainBridgesPath()}>Puentes de {YEAR} en toda España</Link>
          </p>

          <YearGrid days={cityGridDays(c)} locale="es" heading={grid.heading} intro={grid.intro} path={cityPath(c)} workingDays={grid.workingDays} />

          <h2 id="preguntas">Preguntas frecuentes</h2>
          {faq.map((item) => (
            <section key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </section>
          ))}

          <h2 id="otras">Otras ciudades {c.community.de}</h2>
          {/* Same province first where the community has several (1 Dec 2026, plan item 1.6: the nearest cities). */}
          {nearGroups.map((g) => (
            <section key={g.label ?? "all"}>
              {g.label ? <h3>{g.label}</h3> : null}
              <ul>
                {g.cities.map((x) => (
                  <li key={x.slug}>
                    <Link href={cityPath(x)}>Festivos locales de {x.name}</Link> <small className="text-[var(--color-muted)]">({cityListLine(x)})</small>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {similar.length ? (
            <>
              <h3>Ciudades de otras comunidades de tamaño parecido</h3>
              <ul>
                {similar.map((x) => (
                  <li key={`${x.region}/${x.slug}`}>
                    <Link href={cityPath(x)}>Festivos locales de {x.name}</Link> <small className="text-[var(--color-muted)]">({cityListLine(x)})</small>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p>
            <Link href={`${communityPath(c.community)}#locales`}>Dónde se publican las fiestas locales del resto de municipios {c.community.de}</Link>
            {" · "}
            <Link href={communityPath(c.community)}>Calendario laboral {YEAR} {c.community.de}</Link>
            {" · "}
            <Link href={spainHubPath()}>Calendario laboral {YEAR} en España</Link>
          </p>
        </div>

        <SourceList
          items={[
            list?.source,
            c.local2026?.source,
            BOE_REF,
            s.decree.status === "published" ? s.decree.text : null,
            { title: `INE: cifras oficiales de población de los municipios de la provincia de ${c.province}, 1 de enero de 2025`, ref: INE_POPULATION.ref, date: INE_POPULATION.date, url: ineTableUrl(c.ineTable) },
          ]}
        />
        <p className="ci-measure mt-2 text-xs text-[var(--color-muted)]">
          <time dateTime={cityReadOn(c)}>
            {councilShort(c) ? "Acuerdo municipal y boletín leídos el" : "Fiestas locales leídas el"} {dayMonthYear(cityReadOn(c), "es")}.
          </time>
        </p>
        <ShareBar locale="es" path={crumbPath(cityCrumbs(c))} title={cityH1(c)} contentType="holidays_2027" variant="full" />
      </div>
    </article>
  );
}
