import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { TownHub } from "@/components/TownHub";
import { ShareBar } from "@/components/share/ShareBar";
import { PLACE_CONTACT_PLACEMENT } from "@/lib/analytics/events";
import { townHub } from "@/lib/engagement/town-hub";
import { getMessages } from "@/lib/i18n";
import { calcPath } from "@/lib/programmatic/calculators/paths";
import { MONTHS } from "@/lib/programmatic/holidays/format";
import { GENCAT_QUOTE, RETEST, cataloniaPrices } from "@/lib/programmatic/itv/catalonia";
import { euros } from "@/lib/programmatic/itv/copy";
import { REGIONS } from "@/lib/programmatic/itv/prices";
import {
  cell,
  confirmLine,
  dayCell,
  generalOnlyNote,
  kmText,
  methodLines,
  monthsLabel,
  officialHoursLabel,
  onDay,
  operatorBrand,
  operatorSourceLine,
  partName,
  phoneText,
  rangeText,
  readOnLine,
  specialDayText,
  stationH1,
  stationLabel,
  weekdayNames,
  words,
  intervalsText,
} from "@/lib/programmatic/itv-stations/copy";
import { SNAPSHOT, itvLive, itvWindow, mapUrl, nearest, nextSaturday, scheduleOf, stationOn } from "@/lib/programmatic/itv-stations/data";
import { OPERATOR_PAGE_UNREAD } from "@/lib/programmatic/itv-stations/operator-exceptions";
import { GENCAT_ITV_PAGE, OPERATORS, OPERATORS_READ, bookingLabel } from "@/lib/programmatic/itv-stations/operators";
import { itvHubPath, itvStationPath } from "@/lib/programmatic/itv-stations/paths";
import { specialDaysFrom, specialRangesFrom, type OperatorExceptions } from "@/lib/programmatic/itv-stations/schedule";
import type { ItvLocale, Station } from "@/lib/programmatic/itv-stations/types";

import { ItvCell, ItvComing, ItvLead, ItvLocalNote, ItvNext, ItvNowNote, ItvSaturday, type ItvLiveData } from "./ItvLive";

export const HUB_CRUMB: Record<ItvLocale, string> = { ca: "ITV de Catalunya", es: "ITV de Cataluña", en: "ITV stations in Catalonia" };

export function hubCrumbs(locale: ItvLocale): Crumb[] {
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: HUB_CRUMB[locale], href: itvHubPath(locale) },
  ];
}

export function stationCrumbs(s: Station, locale: ItvLocale): Crumb[] {
  return [...hubCrumbs(locale), { label: stationLabel(s, locale), href: itvStationPath(locale, s.slug) }];
}

const L = <T,>(locale: ItvLocale, v: Record<ItvLocale, T>): T => v[locale];

/** RD 920/2017 art. 17, read 2 Dec 2026: «elegirá libremente la estación ITV del territorio nacional donde desee realizar la inspección técnica de vehículos». */
const RD_920_2017 = "https://www.boe.es/buscar/act.php?id=BOE-A-2017-12841#a1-9";

const ext = { rel: "noopener nofollow", target: "_blank" } as const;

export function ItvSources({ locale, operator = null, phone = null }: { locale: ItvLocale; operator?: OperatorExceptions | null; phone?: Station["phoneFrom"] | null }) {
  const s = SNAPSHOT.source;
  const cat = REGIONS.find((r) => r.id === "cataluna")!;
  const w = L(locale, {
    ca: { updated: "actualitzat", read: "llegit", licence: "Llicència", ops: "Generalitat: inspecció tècnica de vehicles (operadors i tarifes)" },
    es: { updated: "actualizado", read: "leído", licence: "Licencia", ops: "Generalitat: inspección técnica de vehículos (operadores y tarifas)" },
    en: { updated: "updated", read: "read", licence: "Licence", ops: "Generalitat: vehicle inspection (operators and fees, in Catalan)" },
  });
  return (
    <ol className="ci-sources mt-3">
      <li>
        <a href={s.url} {...ext}>
          {s.name} ({s.id})
        </a>
        <span className="text-[var(--color-muted)]">
          {" "}
          — Generalitat de Catalunya. {s.attribution}. {w.updated} {onDay(s.updatedOn, locale)}, {w.read} {onDay(SNAPSHOT.readOn, locale)}
        </span>
      </li>
      <li>
        <a href={SNAPSHOT.licence.url} {...ext}>
          {w.licence}: {SNAPSHOT.licence.name}
        </a>
      </li>
      <li>
        <a href={GENCAT_ITV_PAGE} {...ext}>
          {w.ops}
        </a>
        <span className="text-[var(--color-muted)]"> — {onDay(OPERATORS_READ, locale)}</span>
      </li>
      <li>
        <a href={cat.sources[0]!.url} {...ext}>
          {cat.sources[0]!.title}
        </a>
      </li>
      {operator ? (
        <li>
          <a href={operator.url} {...ext}>
            {L(locale, { ca: "Pàgina de l'estació al web de l'operador", es: "Página de la estación en la web del operador", en: "The station's page on the operator's website" })}
          </a>
          <span className="text-[var(--color-muted)]">
            {" "}
            — {onDay(operator.read, locale)}: «{operator.quote}»
          </span>
        </li>
      ) : null}
      {phone ? (
        <li>
          <a href={phone.url} {...ext}>
            {L(locale, { ca: "Telèfon de l'estació al web de l'operador", es: "Teléfono de la estación en la web del operador", en: "The station's phone on the operator's website" })}
          </a>
          <span className="text-[var(--color-muted)]">
            {" "}
            — {onDay(phone.readOn, locale)}: «{phone.quote}»
          </span>
        </li>
      ) : null}
      <li>
        <a href={RD_920_2017} {...ext}>
          Real Decreto 920/2017, de 23 de octubre (BOE-A-2017-12841), art. 17
        </a>
        <span className="text-[var(--color-muted)]"> — {onDay(OPERATORS_READ, locale)}</span>
      </li>
    </ol>
  );
}

/** The weekly table(s) of one station, Monday first. */
function WeekTables({ s, locale }: { s: Station; locale: ItvLocale }) {
  const v = words(locale);
  const sc = scheduleOf(s);
  const names = weekdayNames(locale);
  return (
    <>
      {sc.weeks.map((p) => (
        <div key={(p.months ?? []).join("-") || "default"} className="ci-table-scroll mt-3">
          <table className="ci-local-table">
            <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
              {stationLabel(s, locale)} — {monthsLabel(p.months, sc.weeks.length > 1, locale, MONTHS[locale])}
            </caption>
            <thead>
              <tr>
                <th scope="col">{v.day}</th>
                <th scope="col">{v.hours}</th>
              </tr>
            </thead>
            <tbody>
              {p.week.map((intervals, i) => (
                <tr key={names[i]}>
                  <th scope="row">{names[i]}</th>
                  <td>{dayCell(intervals, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}

/** One station: today's answer, Saturday, contact and booking; week, special days, price, nearest, FAQ, method, sources. */
export function ItvStationPage({ station: s, locale, today, time }: { station: Station; locale: ItvLocale; today: string; time: string }) {
  const v = words(locale);
  const sc = scheduleOf(s);
  const op = OPERATORS[s.operator];
  const sat = stationOn(s, nextSaturday(today), locale);
  // What the browser needs to redo "today" (ItvLive): the station, its schedule and its town's holidays.
  const live: ItvLiveData = { locale, st: itvLive(s, locale), initial: { date: today, time } };
  const h1 = stationH1(s, locale);
  const path = itvStationPath(locale, s.slug);
  const map = mapUrl(s);
  const part = partName(s);
  const p = cataloniaPrices();
  const e = (x: number) => euros(x, locale);
  const days = specialDaysFrom(sc, today);
  const ranges = specialRangesFrom(sc, today);
  const near = nearest(s);
  const nearWindow = itvWindow(
    near.map((x) => x.station),
    today,
    locale,
    (sd) => cell(sd.answer, locale),
  );
  const satDate = nextSaturday(today);
  const opensSaturday = sat.answer.kind === "hours" && sat.answer.intervals.length > 0;
  const weekSat = sc.weeks.find((w) => w.months === null)!.week[5]!;
  const booking = op.booking ?? op.home;

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={stationCrumbs(s, locale)} locale={locale} />
          <h1 className="ci-measure">{h1}</h1>
          <p className="ci-measure ci-lead mt-3 text-lg">
            <ItvLead data={live} />
          </p>
          <ItvNext data={live} className="ci-measure mt-2" />
          <p className="ci-measure mt-2">
            <ItvSaturday data={live} />
          </p>
          <ItvLocalNote data={live} className="ci-measure mt-2 text-sm" />
          {!sc.specialDaysListed && !sc.operator ? <p className="ci-measure mt-2 text-sm">{generalOnlyNote(s, locale)}</p> : null}
          {OPERATOR_PAGE_UNREAD.includes(s.id) ? <p className="ci-measure mt-2 text-sm">{confirmLine(s, locale)}</p> : null}
          <dl className="ci-facts ci-measure mt-5" data-ci-placement={PLACE_CONTACT_PLACEMENT}>
            <div className="contents">
              <dt>{v.operator}</dt>
              <dd>
                {op.brand}
                {part ? ` · ${L(locale, { ca: "estació", es: "estación", en: "station" })} ${part}` : ""} ({s.id})
              </dd>
            </div>
            <div className="contents">
              <dt>{v.address}</dt>
              <dd>
                {s.street}, {s.postcode} {s.town} (
                <a href={map} {...ext}>
                  {v.map}
                </a>
                )
              </dd>
            </div>
            <div className="contents">
              <dt>{v.phone}</dt>
              <dd>{s.phone ? <a href={`tel:+34${s.phone}`}>{phoneText(s.phone)}</a> : v.phoneNone}</dd>
            </div>
            <div className="contents">
              <dt>{v.booking}</dt>
              <dd>
                <a href={booking} {...ext}>
                  {bookingLabel(op, locale)}
                </a>
              </dd>
            </div>
            <div className="contents">
              <dt>{L(locale, { ca: "Preu màxim", es: "Precio máximo", en: "Maximum price" })}</dt>
              <dd>
                {L(locale, {
                  ca: `Turisme de benzina ${e(p.petrolCar)}, dièsel ${e(p.dieselCar)}, sense IVA ni taxes`,
                  es: `Turismo de gasolina ${e(p.petrolCar)}, diésel ${e(p.dieselCar)}, sin IVA ni tasas`,
                  en: `Petrol car ${e(p.petrolCar)}, diesel ${e(p.dieselCar)}, before VAT and fees`,
                })}{" "}
                (<a href="#preu">{L(locale, { ca: "taula", es: "tabla", en: "table" })}</a>)
              </dd>
            </div>
          </dl>
          <ItvComing data={live} officialHref={sc.operator?.url ?? op.home} officialLabel={`${officialHoursLabel(s, locale)} →`} className="ci-measure mt-4" />
          <ItvNowNote initial={live.initial} locale={locale} className="ci-measure mt-3 text-xs text-[var(--color-muted)]" />
          <ShareBar locale={locale} path={path} title={h1} contentType="itv_station" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <h2 id="horari">{v.week}</h2>
          <WeekTables s={s} locale={locale} />
          <details className="mt-3">
            <summary>{v.registerText}</summary>
            <blockquote lang="ca">
              <p>{sc.quote}</p>
            </blockquote>
          </details>

          <h2 id="dies-especials">{v.special}</h2>
          {days.length || ranges.length ? (
            <ul>
              {ranges.map((r) => (
                <li key={`${r.from}-${r.to}`}>
                  {rangeText(r.from, r.to, locale)}: {r.hours === "unknown" ? "?" : intervalsText(r.hours, locale)}
                </li>
              ))}
              {days.map((d) => (
                <li key={d.date}>
                  {specialDayText(d.date, locale)}: {d.conflict ? L(locale, { ca: "la Generalitat diu", es: "la Generalitat dice", en: "the Generalitat says" }) : null}{" "}
                  {d.intervals.length ? intervalsText(d.intervals, locale) : L(locale, { ca: "tancada", es: "cerrada", en: "closed" })}
                  {d.byOperator ? ` (${L(locale, { ca: "operador", es: "operador", en: "operator" })})` : ""}
                  {d.conflict ? L(locale, { ca: "; l'operador no ho diu: confirma-ho", es: "; el operador no lo dice: confírmalo", en: "; the operator does not say so: check first" }) : ""}
                </li>
              ))}
            </ul>
          ) : sc.specialDaysListed ? (
            <p>{v.specialNone}</p>
          ) : null}
          {sc.operator ? <p className="text-sm">{operatorSourceLine(s, sc.operator.read, locale)}</p> : null}
          {!sc.specialDaysListed && !sc.operator ? <p>{generalOnlyNote(s, locale)}</p> : null}
          <p>{v.eves}</p>

          <h2 id="preu">{v.price}</h2>
          <div className="ci-table-scroll mt-3">
            <table className="ci-local-table">
              <thead>
                <tr>
                  <th scope="col">{v.priceCols[0]}</th>
                  <th scope="col">{v.priceCols[1]}</th>
                </tr>
              </thead>
              <tbody>
                {REGIONS.find((r) => r.id === "cataluna")!
                  .prices!.slice(0, 5)
                  .map((row) => (
                    <tr key={row.label.es}>
                      <th scope="row">{row.label[locale]}</th>
                      <td>{e(row.amount)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <p>
            {L(locale, {
              ca: `Són els màxims que fixa la Generalitat (Ordre IUE/361/2010) per a totes les estacions de Catalunya: ${op.brand} pot cobrar menys. Si l'ITV surt desfavorable, tornar a la mateixa estació en ${RETEST.freeDays} dies naturals és gratuït (un sol cop); en ${RETEST.months} mesos, el ${RETEST.pct} % de la tarifa.`,
              es: `Son los máximos que fija la Generalitat (Ordre IUE/361/2010) para todas las estaciones de Cataluña: ${op.brand} puede cobrar menos. Si la ITV sale desfavorable, volver a la misma estación en ${RETEST.freeDays} días naturales es gratis (una sola vez); en ${RETEST.months} meses, el ${RETEST.pct} % de la tarifa.`,
              en: `These are the Generalitat's maximums (Ordre IUE/361/2010) for every station in Catalonia: ${op.brand} may charge less. If the inspection is failed, going back to the same station within ${RETEST.freeDays} calendar days is free (once); within ${RETEST.months} months, ${RETEST.pct}% of the fee.`,
            })}
          </p>
          <blockquote lang="ca">
            <p>«{GENCAT_QUOTE.free}»</p>
          </blockquote>
          {op.prices ? (
            <p>
              <a href={op.prices} {...ext}>
                {L(locale, { ca: `Tarifes de ${op.brand}`, es: `Tarifas de ${op.brand}`, en: `${op.brand} fees` })}
              </a>
            </p>
          ) : null}

          <h2 id="cita">{v.book}</h2>
          <p>
            {L(locale, {
              ca: `La cita es demana a l'operador de l'estació, ${op.brand}: `,
              es: `La cita se pide al operador de la estación, ${op.brand}: `,
              en: `You book with the station's operator, ${op.brand}: `,
            })}
            <a href={booking} {...ext}>
              {bookingLabel(op, locale)}
            </a>
            {s.phone
              ? L(locale, { ca: `, o al telèfon ${phoneText(s.phone)}.`, es: `, o en el teléfono ${phoneText(s.phone)}.`, en: `, or by phone on ${phoneText(s.phone)}.` })
              : "."}{" "}
            {L(locale, {
              ca: "Pots triar l'estació que vulguis (Reial decret 920/2017, art. 17); a Catalunya el preu màxim és el mateix a totes.",
              es: "Puedes elegir la estación que quieras (Real Decreto 920/2017, art. 17); en Cataluña el precio máximo es el mismo en todas.",
              en: "You may choose any station (Royal Decree 920/2017, art. 17); in Catalonia the maximum price is the same at all of them.",
            })}
          </p>

          <h2 id="quan-toca">{v.due}</h2>
          <p>
            {L(locale, {
              ca: "Aquesta pàgina diu on i quan obre l'estació. Per saber quan et toca passar l'ITV (anys del vehicle, data límit i fins a quants dies la pots avançar), fes servir la ",
              es: "Esta página dice dónde y cuándo abre la estación. Para saber cuándo te toca pasar la ITV (años del vehículo, fecha límite y cuántos días puedes adelantarla), usa la ",
              en: "This page says where and when the station opens. To work out when your ITV is due (vehicle age, deadline and how early you can go), use the ",
            })}
            <Link href={calcPath("itv", locale)}>{L(locale, { ca: "calculadora de l'ITV", es: "calculadora de la ITV", en: "ITV due-date calculator" })}</Link>.
          </p>

          <h2 id="properes">{v.near}</h2>
          <div className="ci-table-scroll mt-3">
            <table className="ci-local-table">
              <thead>
                <tr>
                  {v.nearCols.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {near.map(({ station: o, km }) => (
                  <tr key={o.id}>
                    <th scope="row">
                      <Link href={itvStationPath(locale, o.slug)}>{stationLabel(o, locale)}</Link>
                    </th>
                    <td>{operatorBrand(o)}</td>
                    <td>{kmText(km, locale)}</td>
                    <td>
                      <ItvCell w={nearWindow} id={o.id} which="today" initial={live.initial} fallback={cell(stationOn(o, today, locale).answer, locale)} />
                    </td>
                    <td>
                      <ItvCell w={nearWindow} id={o.id} which="saturday" initial={live.initial} fallback={cell(stationOn(o, satDate, locale).answer, locale)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-[var(--color-muted)]">
            {L(locale, { ca: "Distància en línia recta. ", es: "Distancia en línea recta. ", en: "Straight-line distance. " })}
            <Link href={itvHubPath(locale)}>{v.hub}</Link>
          </p>

          <TownHub hub={townHub(s.townSlug, locale, "itv", today)} />

          <h2 id="preguntes">{v.faq}</h2>
          <h3>{L(locale, { ca: `Obre el dissabte l'${stationLabel(s, locale)}?`, es: `¿Abre los sábados la ${stationLabel(s, locale)}?`, en: `Is the ${stationLabel(s, locale)} open on Saturdays?` })}</h3>
          <p>
            {weekSat.length
              ? L(locale, {
                  ca: `Sí: l'horari general del dissabte és ${intervalsText(weekSat, locale)}.`,
                  es: `Sí: el horario general del sábado es ${intervalsText(weekSat, locale)}.`,
                  en: `Yes: the general Saturday hours are ${intervalsText(weekSat, locale)}.`,
                })
              : L(locale, {
                  ca: "Segons l'horari publicat, els dissabtes no obre (llevat dels dies especials que surten a la llista de dalt).",
                  es: "Según el horario publicado, los sábados no abre (salvo los días especiales de la lista de arriba).",
                  en: "According to the published hours, it does not open on Saturdays (except any special day listed above).",
                })}{" "}
            <ItvSaturday data={live} />
            {!opensSaturday && near.some(({ station: o }) => cell(stationOn(o, satDate, locale).answer, locale) !== dayCell([], locale))
              ? L(locale, { ca: " A la taula d'ITV properes hi ha les que obren.", es: " En la tabla de ITV cercanas están las que abren.", en: " The nearest-stations table shows which ones open." })
              : ""}
          </p>
          <h3>{L(locale, { ca: "Obre els festius?", es: "¿Abre los festivos?", en: "Is it open on public holidays?" })}</h3>
          <p>
            {L(locale, {
              ca: "L'horari que publica la Generalitat no en diu res. Aquesta pàgina no la dona mai per oberta un festiu si el text no anomena aquell dia: confirma-ho amb l'operador.",
              es: "El horario que publica la Generalitat no dice nada. Esta página nunca la da por abierta un festivo si el texto no nombra ese día: confírmalo con el operador.",
              en: "The hours the Generalitat publishes say nothing about them. This page never shows it open on a holiday unless the text names that day: check with the operator.",
            })}
          </p>
          <h3>{L(locale, { ca: "Què passa si no passo l'ITV?", es: "¿Qué pasa si no paso la ITV?", en: "What if my car fails?" })}</h3>
          <p>
            {L(locale, {
              ca: `Tens ${RETEST.months} mesos per arreglar els defectes i tornar-hi: a la mateixa estació, en ${RETEST.freeDays} dies naturals, la segona inspecció és gratuïta; després, el ${RETEST.pct} % de la tarifa.`,
              es: `Tienes ${RETEST.months} meses para reparar los defectos y volver: en la misma estación, en ${RETEST.freeDays} días naturales, la segunda inspección es gratis; después, el ${RETEST.pct} % de la tarifa.`,
              en: `You have ${RETEST.months} months to fix the defects and go back: at the same station within ${RETEST.freeDays} calendar days the re-test is free; after that, ${RETEST.pct}% of the fee.`,
            })}
          </p>

          <h2 id="metode">{v.method}</h2>
          <ul>
            {methodLines(locale, SNAPSHOT.readOn, SNAPSHOT.source.updatedOn).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <section className="mt-12" aria-labelledby="fonts">
            <h2 id="fonts" className="font-sans text-base font-semibold">
              {v.sources}
            </h2>
            <ItvSources locale={locale} operator={sc.operator ?? null} phone={s.phoneFrom ?? null} />
            <p className="mt-3 text-sm text-[var(--color-muted)]">{readOnLine(locale, SNAPSHOT.readOn)}</p>
            <SourcesPolicyLink locale={locale} />
          </section>

          <ShareBar locale={locale} path={path} title={h1} contentType="itv_station" variant="full" />
        </div>
      </div>
    </article>
  );
}
