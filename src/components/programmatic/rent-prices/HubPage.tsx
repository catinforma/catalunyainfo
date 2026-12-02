import Link from "next/link";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { ShareBar } from "@/components/share/ShareBar";
import { hubComarques, hubRows, hubWords, rentCalcPath, zoneCheckerPath } from "@/lib/programmatic/rent-prices/copy";
import { rentHubPath, rentTownPath } from "@/lib/programmatic/rent-prices/paths";
import type { RpLocale } from "@/lib/programmatic/rent-prices/types";

import { RentSources, hubCrumbs } from "./TownPage";

/** The hub: Catalonia's figure and what it is, the 50 towns in one table, the pilot comarques, links (the zona tensionada checker owns that question), method and sources. */
export function RentHubPage({ locale }: { locale: RpLocale }) {
  const v = hubWords(locale);
  const rows = hubRows(locale);
  const comarques = hubComarques(locale);
  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={hubCrumbs(locale)} locale={locale} />
          <h1 className="ci-measure">{v.h1}</h1>
          <p className="ci-measure mt-3 text-lg text-[var(--color-ink-soft)]">{v.lead}</p>
          <p className="ci-measure mt-2 text-sm text-[var(--color-muted)]">{v.what}</p>
          <ShareBar locale={locale} path={rentHubPath(locale)} title={v.h1} contentType="rent_prices_hub" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <h2 id="municipis">{v.headings.towns}</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{v.tableNote}</caption>
              <thead>
                <tr>
                  {[v.cols.town, v.cols.comarca, v.cols.rent, v.cols.change, v.cols.contracts].map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.slug}>
                    <th scope="row">
                      <Link href={rentTownPath(locale, r.slug)}>{r.name}</Link>
                    </th>
                    <td>{r.comarca}</td>
                    <td>{r.rent}</td>
                    <td>{r.change}</td>
                    <td>{r.contracts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-[var(--color-muted)]">{v.pilotNote}</p>

          <h2 id="comarques">{v.headings.comarques}</h2>
          <p>{v.comarquesNote}</p>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table">
              <thead>
                <tr>
                  {[v.comarcaCols.comarca, v.comarcaCols.rent, v.comarcaCols.contracts].map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comarques.map((c) => (
                  <tr key={c.comarca}>
                    <th scope="row">{c.comarca}</th>
                    <td>{c.rent}</td>
                    <td>{c.contracts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 id="eines">{v.headings.tools}</h2>
          <ul>
            <li>
              {v.zoneLine.before}
              <Link href={zoneCheckerPath(locale)}>{v.zoneLine.link}</Link>.
            </li>
            <li>
              <Link href={rentCalcPath(locale)}>{v.rentCalc}</Link>
            </li>
          </ul>

          <h2 id="metode">{v.headings.method}</h2>
          <ul>
            {v.method.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <section className="mt-12" aria-labelledby="fonts">
            <h2 id="fonts" className="font-sans text-base font-semibold">
              {v.headings.sources}
            </h2>
            <RentSources locale={locale} />
            <p className="mt-3 text-sm text-[var(--color-muted)]">{v.readOn}</p>
            <SourcesPolicyLink locale={locale} />
          </section>
        </div>
        {/* Phones share from here: the compact bar is md-up only (ShareBar, batch 33A). */}
        <ShareBar locale={locale} path={rentHubPath(locale)} title={v.h1} contentType="rent_prices_hub" variant="full" />
      </div>
    </article>
  );
}
