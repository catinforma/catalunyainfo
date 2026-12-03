import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { parkingNextDays, parkingNextDaysWords, parkingTodayLines } from "@/lib/content/batch02/parking-today";
import type { Locale } from "@/lib/i18n/config";

/**
 * "Do I pay for the blue or green zone in Barcelona today?", worked out from
 * AREA's published hours in `batch02/parking-today.ts`.
 *
 * Server-rendered so the answer is in the HTML, like ShopsToday and
 * MetroTonight. `parkingToday` is in DAY_DEPENDENT_BLOCKS, so the nightly cron
 * rebuilds the page; every sentence names its date.
 */
export function ParkingToday({ locale, now }: { locale: Locale; now?: Date }) {
  const today = todayInCatalonia(now);
  const lines = parkingTodayLines(today, locale);
  // 3 Dec 2026 (36C): the same answer for each of the next 14 days (7-8 Dec, 24-31 Dec, 5-6 Jan…).
  const rows = parkingNextDays(today, locale);
  const words = parkingNextDaysWords(locale);
  // The "is-holiday" colour (green) marks a Sunday, when the general hours charge nothing; any other day uses the plain colour.
  return (
    <section className="ci-today" aria-live="off">
      <p className={`ci-today-answer ${lines.free ? "is-holiday" : "is-not"}`}>{lines.headline}</p>
      <dl className="ci-today-facts">
        {lines.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="ci-table-scroll mt-4">
        <table className="ci-local-table">
          <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{words.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{words.head.day}</th>
              <th scope="col">{words.head.blue}</th>
              <th scope="col">{words.head.green}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.date}>
                <th scope="row" className="font-normal">
                  <time dateTime={r.date}>{r.holiday ? <strong>{r.label}</strong> : r.label}</time>
                </th>
                <td>{r.blue}</td>
                <td>{r.green}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ci-today-note">{lines.note}</p>
    </section>
  );
}
