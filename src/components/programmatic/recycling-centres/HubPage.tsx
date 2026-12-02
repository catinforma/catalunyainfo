import Link from "next/link";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { ShareBar } from "@/components/share/ShareBar";
import { displayTown, hubCols, hubH1, hubLead, hubTodayCell, methodLines, nowNote, readOnLine, words } from "@/lib/programmatic/recycling-centres/copy";
import { SNAPSHOT, dayIn, townToday } from "@/lib/programmatic/recycling-centres/data";
import { rcHubPath, rcTownPath } from "@/lib/programmatic/recycling-centres/paths";
import type { RcLocale } from "@/lib/programmatic/recycling-centres/types";

import { RcSources, hubCrumbs } from "./TownPage";

/** The hub: today's state of each pilot town's first readable centre, the 50 towns, method and sources. */
export function RcHubPage({ locale, today, time }: { locale: RcLocale; today: string; time: string }) {
  const cols = hubCols(locale);
  const v = words(SNAPSHOT.pilot[0]!, locale);
  const h1 = hubH1(locale);
  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={hubCrumbs(locale)} locale={locale} />
          <h1 className="ci-measure">{h1}</h1>
          <p className="ci-measure ci-lead mt-3 text-lg">{hubLead(locale, today)}</p>
          <p className="ci-measure mt-3 text-xs text-[var(--color-muted)]">{nowNote(locale)}</p>
          <ShareBar locale={locale} path={rcHubPath(locale)} title={h1} contentType="recycling_centres_hub" />
        </div>
      </header>
      <div className="ci-shell py-10">
        <div className="ci-prose">
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table">
              <thead>
                <tr>
                  <th scope="col">{cols.town}</th>
                  <th scope="col">{cols.comarca}</th>
                  <th scope="col">{cols.centres}</th>
                  <th scope="col">{cols.today}</th>
                </tr>
              </thead>
              <tbody>
                {SNAPSHOT.pilot.map((t) => {
                  const first = townToday(t, today, time, dayIn(t.slug, today, locale))[0];
                  return (
                    <tr key={t.slug}>
                      <th scope="row">
                        <Link href={rcTownPath(locale, t.slug)}>{displayTown(t, locale)}</Link>
                      </th>
                      <td>{t.comarca}</td>
                      <td>{t.centres.length}</td>
                      <td>{hubTodayCell(first, locale)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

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
            <RcSources locale={locale} />
            <p className="mt-3 text-sm text-[var(--color-muted)]">{readOnLine(locale, SNAPSHOT.readOn)}</p>
            <SourcesPolicyLink locale={locale} />
          </section>
          <ShareBar locale={locale} path={rcHubPath(locale)} title={h1} contentType="recycling_centres_hub" variant="full" />
        </div>
      </div>
    </article>
  );
}
