import Link from "next/link";

import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";

import { renderInline } from "@/lib/content/inline";
import { attribution, fairShortName, guidance, guidanceShort, labels, townName } from "@/lib/programmatic/christmas-fairs/copy";
import { comarcaOf, hasEnglish, SNAPSHOT, townByIne } from "@/lib/programmatic/christmas-fairs/data";
import { capitalize, fullDate, rangeText, shortDay, shortRange, weekday } from "@/lib/programmatic/christmas-fairs/format";
import { agendaActivityUrl, fairsHubPath, townPath, type FairsLocale } from "@/lib/programmatic/christmas-fairs/paths";
import type { DatedFair } from "@/lib/programmatic/christmas-fairs/today";
import type { Fair, PendingMarket } from "@/lib/programmatic/christmas-fairs/types";
import { municipality } from "@/lib/programmatic/weekend/data";
import { caEl } from "@/lib/programmatic/holidays/format";

/** Shared, server-rendered pieces of the Christmas fair pages. Nothing here reads the clock. */

/** The dates the browser's "today" box works from, embedded in the HTML. */
export function datedFairs(fairs: readonly Fair[], locale: FairsLocale): DatedFair[] {
  return fairs.map((f) => ({
    id: f.id,
    s: f.start,
    e: f.end,
    n: fairShortName(f, "ca"),
    t: townName(municipality(f.ine)?.name ?? "", locale),
    ...(f.closed.length > 0 ? { x: [...f.closed] } : {}),
  }));
}

/** One fair, in full: what a town page is about. */
export function FairCard({ fair, locale }: { fair: Fair; locale: FairsLocale }) {
  const t = labels(locale);
  const source =
    fair.source === "organiser" || (fair.checked && fair.datasetDates)
      ? t.fromOrganiser(fair.checked!.publisher, fullDate(fair.checked!.readOn, locale))
      : fair.checked
        ? t.confirmed(fair.checked.publisher, fullDate(fair.checked.readOn, locale))
        : fair.source === "agenda"
          ? t.fromAgenda
          : t.fromCalendar;
  // An agenda row links its own page on the Agenda Cultural (dates, hours, organiser).
  const agendaUrl = fair.source === "agenda" && !fair.checked ? agendaActivityUrl(fair.id) : null;
  return (
    <section className="ci-agenda mt-6" aria-label={fair.name}>
      <h3 className="ci-agenda-heading">{fair.name}</h3>
      {locale === "es" && fair.nameEs && fair.nameEs !== fair.name ? <p className="ci-agenda-range">{fair.nameEs}</p> : null}
      <p className="ci-agenda-summary">
        <time dateTime={fair.start}>{capitalize(rangeText(fair.start, fair.end, locale))}</time>
      </p>
      <ul className="mt-3">
        {fair.place ? (
          <li>
            <strong>{t.place}:</strong> {fair.place}
          </li>
        ) : null}
        {fair.organiser ? (
          <li>
            <strong>{t.organiser}:</strong> {fair.organiser}
          </li>
        ) : null}
        {fair.hours ? (
          <li>
            <strong>{t.hours}:</strong> {fair.hours[locale]}
          </li>
        ) : null}
        {fair.since ? (
          <li>
            <strong>{t.since}:</strong> {fair.since}
          </li>
        ) : null}
        {fair.web ? (
          <li>
            <a href={fair.web} rel="noopener nofollow" target="_blank">
              {fair.webReplaced ? t.councilWebsite : t.website}
            </a>
          </li>
        ) : null}
      </ul>
      <p className="ci-agenda-meta">
        {agendaUrl ? (
          <a href={agendaUrl} rel="noopener" target="_blank">
            {source}
          </a>
        ) : (
          source
        )}
        {fair.datasetDates ? ` ${t.corrected(rangeText(fair.datasetDates.start, fair.datasetDates.end, locale, { weekdays: false }))}` : ""}
        {fair.toConfirm ? ` ${t.toConfirm}` : ""}
      </p>
      {fair.unconfirmed ? (
        <p className="ci-agenda-meta">
          <strong>{t.notConfirmed}</strong> {fair.unconfirmed.shows[locale]}{" "}
          <a href={fair.unconfirmed.url} rel="noopener nofollow" target="_blank">
            {fair.unconfirmed.publisher}
          </a>
          {`, ${t.checkedOn(fullDate(fair.unconfirmed.readOn, locale))}`}
        </p>
      ) : null}
      {fair.checked ? (
        <blockquote className="mt-2 text-sm text-[var(--color-ink-soft)]" lang="ca">
          «{fair.checked.quote}»{" "}
          <a href={fair.checked.url} rel="noopener nofollow" target="_blank">
            {fair.checked.publisher}
          </a>
        </blockquote>
      ) : null}
    </section>
  );
}

/**
 * The organiser's programme for one edition (`FairDetails`, 20 Nov 2026):
 * why the dates moved, the day-by-day highlights, what is new, tickets, what
 * stays on afterwards, and the official files it was read in.
 */
export function FairProgramme({ fair, locale, heading }: { fair: Fair; locale: FairsLocale; heading: boolean }) {
  const d = fair.details;
  if (!d) return null;
  const t = labels(locale);
  return (
    <section aria-labelledby={`ci-xmas-programme-${fair.id.replace(/[^a-z0-9-]+/gi, "-")}`}>
      <h2 id={`ci-xmas-programme-${fair.id.replace(/[^a-z0-9-]+/gi, "-")}`}>{heading ? t.programme : `${fair.name}: ${t.programme.toLowerCase()}`}</h2>
      {d.why ? <p>{renderInline(d.why[locale])}</p> : null}
      <ul>
        {d.programme.map((line) => (
          <li key={line.ca}>{renderInline(line[locale])}</li>
        ))}
      </ul>
      {d.news && d.news.length > 0 ? (
        <>
          <h3>{t.news}</h3>
          {d.news.map((line) => (
            <p key={line.ca}>{renderInline(line[locale])}</p>
          ))}
        </>
      ) : null}
      {d.tickets ? (
        <>
          <h3>{t.tickets}</h3>
          <p>{renderInline(d.tickets[locale])}</p>
        </>
      ) : null}
      {d.after ? <p>{renderInline(d.after[locale])}</p> : null}
      <h3>{t.officialLinks}</h3>
      <ul>
        {d.links.map((l) => (
          <li key={l.url}>
            <a href={l.url} rel="noopener nofollow" target="_blank">
              {l.label[locale]}
            </a>
          </li>
        ))}
      </ul>
      <p className="ci-agenda-meta">{t.detailsFrom(d.organizer?.name ?? fair.checked?.publisher ?? fair.organiser ?? "", fullDate(d.readOn, locale))}</p>
    </section>
  );
}

/**
 * Day by day (3 Dec 2026, lot 35A): one row per day the organiser's pages give
 * (`FairDetails.days`), with that day's hours and main items, right after the
 * key facts: the answer to "what is on on Saturday" before the long programme.
 * The hub's responsive table (`ci-table`, rows stack on phones with each
 * cell's label). Static: nothing here reads the clock.
 */
export function FairDays({ fairs, locale }: { fairs: readonly Fair[]; locale: FairsLocale }) {
  const withDays = fairs.filter((f) => (f.details?.days?.length ?? 0) > 0);
  if (withDays.length === 0) return null;
  const t = labels(locale);
  return (
    <section aria-labelledby="ci-xmas-days">
      <h2 id="ci-xmas-days">{t.dayByDay}</h2>
      {withDays.map((f) => (
        <div key={f.id} className="ci-table-wrap mt-4">
          <table className="ci-table" role="table">
            <caption>{t.dayCaption(fairShortName(f, locale))}</caption>
            <thead>
              <tr role="row">
                {([t.dayCols.day, t.dayCols.hours, t.dayCols.what] as const).map((h) => (
                  <th key={h} scope="col" role="columnheader">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {f.details!.days!.map((d) => (
                <tr key={d.date} role="row">
                  <th scope="row" role="rowheader" className="font-normal whitespace-nowrap" data-label={t.dayCols.day}>
                    <time dateTime={d.date}>{`${capitalize(weekday(d.date, locale))} ${shortDay(d.date, locale)}`}</time>
                  </th>
                  <td role="cell" data-label={t.dayCols.hours}>
                    {d.hours[locale]}
                  </td>
                  <td role="cell" data-label={t.dayCols.what}>
                    {d.what[locale]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}

/** The organiser's own "how to get there" (shuttle buses, parking), before the generic train and bus guidance. */
export function FairAccess({ fairs, locale }: { fairs: readonly Fair[]; locale: FairsLocale }) {
  const lines = fairs.flatMap((f) => f.details?.access ?? []);
  if (lines.length === 0) return null;
  return (
    <>
      {lines.map((line) => (
        <p key={line.ca}>{renderInline(line[locale])}</p>
      ))}
    </>
  );
}

/** Fairs in date order, one line each, each linked to its town's page where that page exists in this locale. */
export function FairRows({ fairs, locale }: { fairs: readonly Fair[]; locale: FairsLocale }) {
  return (
    <ul className="ci-agenda-list mt-3">
      {fairs.map((f) => {
        const town = townByIne(f.ine);
        const m = municipality(f.ine);
        const name = townName(m?.name ?? "", locale);
        const linked = town && (locale !== "en" || hasEnglish(town));
        return (
          <li key={f.id} className="ci-agenda-item">
            <p className="ci-agenda-title">
              {linked ? <Link href={townPath(locale, town.slug)}>{f.name}</Link> : f.web ? (
                <a href={f.web} rel="noopener nofollow" target="_blank">
                  {f.name}
                </a>
              ) : (
                f.name
              )}
            </p>
            <p className="ci-agenda-meta">
              {name} ({m ? comarcaOf(m) : ""}) · <time dateTime={f.start}>{shortRange(f.start, f.end, locale)}</time>
              {f.place ? ` · ${f.place}` : ""}
              {/* The organiser's programme and how to get there, on the town page (organisers.ts `details`, 20 Nov 2026). */}
              {linked && f.details ? (
                <>
                  {" · "}
                  <Link href={`${townPath(locale, town.slug)}#com-arribar`}>{labels(locale).programmeLink}</Link>
                </>
              ) : null}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function PendingList({ markets, locale }: { markets: readonly PendingMarket[]; locale: FairsLocale }) {
  if (markets.length === 0) return null;
  return (
    <ul>
      {markets.map((p) => (
        <li key={p.id}>
          <strong>{p.name}</strong> ({townName(municipality(p.ine)?.name ?? "", locale)}): {p.shows[locale]}{" "}
          <a href={p.url} rel="noopener nofollow" target="_blank">
            {p.publisher}
          </a>
          {locale === "en" ? `, checked ${fullDate(p.readOn, locale)}.` : locale === "es" ? `, revisado el ${fullDate(p.readOn, locale)}.` : `, revisat ${caEl(fullDate(p.readOn, locale))}.`}
        </li>
      ))}
    </ul>
  );
}

export function Guidance({ locale }: { locale: FairsLocale }) {
  const t = labels(locale);
  return (
    <section aria-labelledby="ci-xmas-guide">
      <h2 id="ci-xmas-guide">{t.howToRead}</h2>
      {guidance(locale, SNAPSHOT.sources.fairs.url, SNAPSHOT.sources.agenda.url).map((text) => (
        <p key={text}>{renderInline(text)}</p>
      ))}
    </section>
  );
}

/** Town pages: the advice for the day and a link to the hub's full note (`Guidance`), 17 Nov 2026. */
export function GuidanceShort({ locale }: { locale: FairsLocale }) {
  return <p className="mt-8">{renderInline(guidanceShort(locale, fairsHubPath(locale)))}</p>;
}

/** The two datasets, every organiser page the list uses, and the day the data was read. */
export function Sources({ locale, fairs }: { locale: FairsLocale; fairs: readonly Fair[] }) {
  const t = labels(locale);
  const { fairs: calendar, agenda } = SNAPSHOT.sources;
  const date = (iso: string | null) => (iso ? fullDate(iso, locale) : "");
  const organisers = [
    ...new Map(
      fairs.flatMap((f) => [f.checked, f.unconfirmed]).filter((o): o is NonNullable<typeof o> => Boolean(o)).map((o) => [o.url, { url: o.url, publisher: o.publisher, readOn: o.readOn }]),
    ).values(),
  ];
  const updated = locale === "en" ? "updated" : locale === "es" ? "actualizado el" : "actualitzat el";
  const read = locale === "en" ? "read on" : locale === "es" ? "leída el" : "llegit el";
  return (
    <section className="mt-12" aria-labelledby="ci-xmas-sources">
      <h2 id="ci-xmas-sources" className="font-sans text-base font-semibold">
        {t.sources}
      </h2>
      <p className="mt-1 text-sm">{renderInline(attribution(locale, { fairs: date(calendar.updated), agenda: date(agenda.updated) }))}</p>
      <ol className="ci-sources mt-3">
        {[calendar, agenda].map((source) => (
          <li key={source.url}>
            <span>
              <a href={source.url} rel="noopener nofollow" target="_blank">
                {source.name}
              </a>
              <span className="text-[var(--color-muted)]">
                {" "}
                — {source.publisher}
                {source.updated ? `, ${updated} ${date(source.updated)}` : ""}
              </span>
            </span>
          </li>
        ))}
        {organisers.map((o) => (
          <li key={o.url}>
            <span>
              <a href={o.url} rel="noopener nofollow" target="_blank">
                {o.publisher}
              </a>
              <span className="text-[var(--color-muted)]">
                {" "}
                — {read} {date(o.readOn)}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-[var(--color-muted)]">{t.readOn(date(SNAPSHOT.readOn))}</p>
      <SourcesPolicyLink locale={locale} />
    </section>
  );
}
