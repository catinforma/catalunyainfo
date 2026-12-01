import { dayMonth, type DateLocale } from "@/lib/programmatic/holidays/format";
import { YEAR } from "@/lib/programmatic/spain-2027/calendar";
import { yearGrid, type GridInput, type GridKind } from "@/lib/programmatic/spain-2027/year-grid";
import { absoluteUrl } from "@/lib/site";

import { PrintButton } from "./PrintButton";

/**
 * The 2027 calendar month by month, printable (1 Dec 2026, plan item 1.7):
 * twelve small month grids with each day off coloured by who fixes it, a
 * legend, and a print button. The days come from the page's own table
 * (year-grid.ts); the page's address is printed under the grid so a printed
 * sheet cites where it comes from.
 */

const HEAD: Record<DateLocale, { abbr: string; full: string }[]> = {
  es: ["L|lunes", "M|martes", "X|miércoles", "J|jueves", "V|viernes", "S|sábado", "D|domingo"].map(split),
  ca: ["Dl|dilluns", "Dt|dimarts", "Dc|dimecres", "Dj|dijous", "Dv|divendres", "Ds|dissabte", "Dg|diumenge"].map(split),
  en: ["M|Monday", "T|Tuesday", "W|Wednesday", "T|Thursday", "F|Friday", "S|Saturday", "S|Sunday"].map(split),
};

function split(s: string) {
  const [abbr, full] = s.split("|");
  return { abbr: abbr!, full: full! };
}

const LEGEND: Record<DateLocale, Record<GridKind, string>> = {
  es: { boe: "Festivo nacional o autonómico (BOE)", island: "Fiesta insular", local: "Fiesta local", council: "Fiesta local aprobada por el Ayuntamiento, pendiente del boletín" },
  ca: { boe: "Festiu estatal o autonòmic (BOE)", island: "Festa insular", local: "Festa local", council: "Festa local aprovada per l'Ajuntament, pendent del butlletí" },
  en: { boe: "National or regional holiday (BOE)", island: "Island holiday", local: "Local holiday", council: "Local holiday approved by the council, not yet in the bulletin" },
};

const UI: Record<DateLocale, { print: string; weekend: string; working: (n: number) => string; from: string }> = {
  es: { print: "Imprimir el calendario", weekend: "Sábados y domingos en gris.", working: (n) => `${n} laborables`, from: "Calendario de CatalunyaInfo:" },
  ca: { print: "Imprimeix el calendari", weekend: "Dissabtes i diumenges en gris.", working: (n) => `${n} feiners`, from: "Calendari de CatalunyaInfo:" },
  en: { print: "Print the calendar", weekend: "Saturdays and Sundays in grey.", working: (n) => `${n} working days`, from: "Calendar by CatalunyaInfo:" },
};

export const YEAR_GRID_ID: Record<DateLocale, string> = { es: "imprimir", ca: "imprimir", en: "print" };

export function YearGrid({
  days,
  locale,
  heading,
  intro,
  path,
  workingDays,
}: {
  days: GridInput[];
  locale: DateLocale;
  heading: string;
  /** One sentence on what the grid holds (and what it still lacks). */
  intro: string;
  /** The page's own path, printed under the grid. */
  path: string;
  /** Show each month's working days: only when every day off of the place is in `days`. */
  workingDays: boolean;
}) {
  const months = yearGrid(days, locale);
  const kinds = (["boe", "island", "local", "council"] as const).filter((k) => days.some((d) => d.kind === k));
  const ui = UI[locale];
  return (
    <section id={YEAR_GRID_ID[locale]} className="ci-year-grid" data-print-area aria-labelledby={`${YEAR_GRID_ID[locale]}-h`}>
      <h2 id={`${YEAR_GRID_ID[locale]}-h`}>{heading}</h2>
      <p>
        {intro} {ui.weekend}
      </p>
      <ul className="ci-year-legend">
        {kinds.map((k) => (
          <li key={k}>
            <span className={`ci-year-swatch is-${k}`} aria-hidden="true" /> {LEGEND[locale][k]}
          </li>
        ))}
      </ul>
      <div className="ci-year-months">
        {months.map((m) => (
          <table key={m.month} className="ci-month">
            <caption>
              {m.name} {YEAR}
              {workingDays ? <small> · {ui.working(m.workingDays)}</small> : null}
            </caption>
            <thead>
              <tr>
                {HEAD[locale].map((h) => (
                  <th key={h.full} scope="col">
                    <abbr title={h.full}>{h.abbr}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.weeks.map((w, i) => (
                <tr key={i}>
                  {w.map((d, j) =>
                    d ? (
                      <td
                        key={d.date}
                        className={[d.weekend ? "is-weekend" : "", d.holiday ? `is-${d.holiday.kind}` : ""].filter(Boolean).join(" ") || undefined}
                        title={d.holiday ? `${dayMonth(d.date, locale)}: ${d.holiday.name ?? LEGEND[locale][d.holiday.kind]}` : undefined}
                      >
                        <time dateTime={d.date}>{d.day}</time>
                      </td>
                    ) : (
                      <td key={`pad-${i}-${j}`} />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <p className="ci-year-grid-from">
        {ui.from} {absoluteUrl(path)}
      </p>
      <p className="ci-year-grid-print">
        <PrintButton label={ui.print} />
      </p>
    </section>
  );
}
