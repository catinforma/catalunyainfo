import Link from "next/link";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { ShareBar } from "@/components/share/ShareBar";
import { calcPath } from "@/lib/programmatic/calculators/paths";
import { cell, hubCols, hubH1, hubLead, hubStar, methodLines, nowNote, operatorBrand, phoneText, provinceHeading, readOnLine, stationLabel, words } from "@/lib/programmatic/itv-stations/copy";
import { SNAPSHOT, byProvince, nextSaturday, stationOn } from "@/lib/programmatic/itv-stations/data";
import { itvHubPath, itvStationPath } from "@/lib/programmatic/itv-stations/paths";
import type { ItvLocale } from "@/lib/programmatic/itv-stations/types";
import { slugify } from "@/lib/programmatic/holidays/slug";

import { ItvSources, hubCrumbs } from "./StationPage";

const L = <T,>(locale: ItvLocale, v: Record<ItvLocale, T>): T => v[locale];

const opens = (a: ReturnType<typeof stationOn>["answer"]) => a.kind === "hours" && a.intervals.length > 0;

/** The hub: the 50 stations by province, today and Saturday, operator, phone; method and sources. */
export function ItvHubPage({ locale, today }: { locale: ItvLocale; today: string }) {
  const cols = hubCols(locale);
  const v = words(locale);
  const h1 = hubH1(locale);
  const saturday = nextSaturday(today);
  const rows = SNAPSHOT.stations.map((s) => ({ s, today: stationOn(s, today, locale), sat: stationOn(s, saturday, locale) }));
  const openToday = rows.filter((r) => opens(r.today.answer)).length;
  const openSat = rows.filter((r) => opens(r.sat.answer)).length;
  const byId = new Map(rows.map((r) => [r.s.id, r]));
  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={hubCrumbs(locale)} locale={locale} />
          <h1 className="ci-measure">{h1}</h1>
          <p className="ci-measure ci-lead mt-3 text-lg">{hubLead(locale, today, openToday, openSat, saturday)}</p>
          <p className="ci-measure mt-3 text-xs text-[var(--color-muted)]">{nowNote(locale)}</p>
          <ShareBar locale={locale} path={itvHubPath(locale)} title={h1} contentType="itv_stations_hub" />
        </div>
      </header>
      <div className="ci-shell py-10">
        <div className="ci-prose">
          <p>
            {L(locale, {
              ca: "Saltar a: ",
              es: "Ir a: ",
              en: "Jump to: ",
            })}
            {byProvince().map((g, i) => (
              <span key={g.province}>
                {i ? " · " : ""}
                <a href={`#${slugify(g.province)}`}>{g.province}</a>
              </span>
            ))}
          </p>
          {byProvince().map((g) => (
            <section key={g.province} aria-labelledby={slugify(g.province)}>
              <h2 id={slugify(g.province)}>{provinceHeading(g.province, locale)}</h2>
              <div className="ci-table-scroll mt-4">
                <table className="ci-local-table">
                  <thead>
                    <tr>
                      <th scope="col">{cols.station}</th>
                      <th scope="col">{cols.operator}</th>
                      <th scope="col">{cols.today}</th>
                      <th scope="col">{cols.saturday}</th>
                      <th scope="col">{cols.phone}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.stations.map((s) => {
                      const r = byId.get(s.id)!;
                      return (
                        <tr key={s.id}>
                          <th scope="row">
                            <Link href={itvStationPath(locale, s.slug)}>{stationLabel(s, locale)}</Link>
                          </th>
                          <td>{operatorBrand(s)}</td>
                          <td>{cell(r.today.answer, locale)}</td>
                          <td>{cell(r.sat.answer, locale)}</td>
                          <td>{s.phone ? phoneText(s.phone) : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
          <p className="text-sm text-[var(--color-muted)]">{hubStar(locale)}</p>
          <p>
            {L(locale, {
              ca: "Per saber quan et toca passar l'ITV i el preu màxim a cada comunitat: ",
              es: "Para saber cuándo te toca pasar la ITV y el precio máximo en cada comunidad: ",
              en: "To work out when your ITV is due and each region's maximum price: ",
            })}
            <Link href={calcPath("itv", locale)}>{L(locale, { ca: "calculadora de l'ITV", es: "calculadora de la ITV", en: "ITV due-date calculator" })}</Link>.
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
            <ItvSources locale={locale} />
            <p className="mt-3 text-sm text-[var(--color-muted)]">{readOnLine(locale, SNAPSHOT.readOn)}</p>
            <SourcesPolicyLink locale={locale} />
          </section>
          <ShareBar locale={locale} path={itvHubPath(locale)} title={h1} contentType="itv_stations_hub" variant="full" />
        </div>
      </div>
    </article>
  );
}
