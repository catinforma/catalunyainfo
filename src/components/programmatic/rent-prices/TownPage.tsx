import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { TownHub } from "@/components/TownHub";
import { ShareBar } from "@/components/share/ShareBar";
import { townHub } from "@/lib/engagement/town-hub";
import { getMessages } from "@/lib/i18n";
import { hasEnglishPage } from "@/lib/programmatic/holidays/english";
import { municipalityPath } from "@/lib/programmatic/holidays/paths";
import { displayTown, eur, rentCalcPath, seriesRows, sinceDay, townFacts, townWords, untilDay, zoneCheckerPath } from "@/lib/programmatic/rent-prices/copy";
import { SNAPSHOT, comarcaTowns, neighbours, openDataName, zoneFacts } from "@/lib/programmatic/rent-prices/data";
import { rentHubPath, rentTownPath } from "@/lib/programmatic/rent-prices/paths";
import type { PilotTown, RpLocale } from "@/lib/programmatic/rent-prices/types";
import { dayMonthYear } from "@/lib/programmatic/holidays/format";
import { elDay, num } from "@/lib/programmatic/rent-update/copy";

export const HUB_CRUMB: Record<RpLocale, string> = { ca: "Preu del lloguer", es: "Precio del alquiler", en: "Average rent" };

export function hubCrumbs(locale: RpLocale): Crumb[] {
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: HUB_CRUMB[locale], href: rentHubPath(locale) },
  ];
}

export function townCrumbs(t: PilotTown, locale: RpLocale): Crumb[] {
  return [...hubCrumbs(locale), { label: displayTown(t, locale), href: rentTownPath(locale, t.slug) }];
}

const W = {
  ca: { act: "Declaració", list: "Llista del Ministeri d'Habitatge al BOE", ext: "Pròrroga", inForce: "vigent", readIt: "Llegeix-la al DOGC", readBoe: "Llegeix-la al BOE", extended: "prorroga la zona en aquest municipi", dropped: "no la prorroga en aquest municipi", none: "Cap declaració inclou aquest municipi." },
  es: { act: "Declaración", list: "Lista del Ministerio de Vivienda en el BOE", ext: "Prórroga", inForce: "vigente", readIt: "Léela en el DOGC", readBoe: "Léela en el BOE", extended: "prorroga la zona en este municipio", dropped: "no la prorroga en este municipio", none: "Ninguna declaración incluye este municipio." },
  en: { act: "Declaration", list: "Ministry of Housing's list in the BOE", ext: "Extension", inForce: "in force", readIt: "Read it in the DOGC", readBoe: "Read it in the BOE", extended: "extends the zone in this town", dropped: "does not extend it in this town", none: "No declaration includes this town." },
} as const;

const SRC_WORD: Record<RpLocale, { updated: string; read: string; licence: string }> = {
  ca: { updated: "actualitzat", read: "llegit", licence: "Llicència" },
  es: { updated: "actualizado", read: "leído", licence: "Licencia" },
  en: { updated: "updated", read: "read", licence: "Licence" },
};

export function RentSources({ locale }: { locale: RpLocale }) {
  const s = SNAPSHOT.sources;
  const w = SRC_WORD[locale];
  const day = (iso: string) => elDay(iso, locale).replace(/^on /, "");
  return (
    <ol className="ci-sources mt-3">
      {[s.municipal, s.supra].map((src) => (
        <li key={src.id}>
          <a href={src.url} rel="noopener nofollow" target="_blank">
            {src.name}
          </a>
          <span className="text-[var(--color-muted)]">
            {" "}
            — Generalitat de Catalunya. {src.attribution} ({src.id}), {w.updated} {day(src.updatedOn)}, {w.read} {day(SNAPSHOT.readOn)}
          </span>
        </li>
      ))}
      <li>
        <a href={SNAPSHOT.licence.url} rel="noopener nofollow" target="_blank">
          {w.licence}: {SNAPSHOT.licence.name}
        </a>
      </li>
    </ol>
  );
}

/** One town: the answer and key figures, the zone, the 8 quarters, the comarca, links, method and sources. */
export function RentTownPage({ town, locale, today }: { town: PilotTown; locale: RpLocale; today: string }) {
  const v = townWords(town, locale);
  const facts = townFacts(town, locale);
  const rows = seriesRows(town, locale);
  const zone = zoneFacts(town, locale);
  const path = rentTownPath(locale, town.slug);
  const w = W[locale];
  const near = neighbours(town);
  const comarca = comarcaTowns(town.comarca);
  const pilotByIne = new Map(SNAPSHOT.pilot.map((t) => [t.ine, t]));
  const holidayHref = locale !== "en" || hasEnglishPage(town.slug) ? municipalityPath(locale, town.slug) : null;

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={townCrumbs(town, locale)} locale={locale} />
          <h1 className="ci-measure">{v.h1}</h1>
          <p className="ci-measure mt-3 text-lg text-[var(--color-ink-soft)]">{v.lead}</p>
          <dl className="ci-facts ci-measure mt-5">
            {facts.map((f) => (
              <div key={f.label} className="contents">
                <dt>{f.label}</dt>
                <dd>
                  {f.href ? <a href={f.href}>{f.value}</a> : f.value}
                  {f.note ? <span className="block text-xs text-[var(--color-muted)]">{f.note}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
          <ShareBar locale={locale} path={path} title={v.h1} contentType="rent_prices_town" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <h2 id="zona-tensionada">{v.headings.zone}</h2>
          <p>
            <strong>{zone.answer.headline}.</strong>
          </p>
          {zone.answer.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}

          <h3>{v.headings.zoneRefs}</h3>
          {zone.act ? (
            <ul>
              <li>
                {w.act}: <q>{zone.act.text}</q>
                {zone.act.bulletin ? ` (${zone.act.bulletin})` : ""}.{" "}
                {zone.act.url ? (
                  <a href={zone.act.url} rel="noopener nofollow" target="_blank">
                    {w.readIt}
                  </a>
                ) : null}
              </li>
              {zone.act.boe && zone.act.boeUrl ? (
                <li>
                  {w.list}: {zone.act.boe}
                  {zone.act.from && zone.act.until ? `, ${w.inForce} ${sinceDay(zone.act.from, locale)} ${untilDay(zone.act.until, locale)}` : ""}.{" "}
                  <a href={zone.act.boeUrl} rel="noopener nofollow" target="_blank">
                    {w.readBoe}
                  </a>
                </li>
              ) : null}
              {zone.extension ? (
                <li>
                  {w.ext}: Resolució {zone.extension.number} ({zone.extension.bulletin}, {dayMonthYear(zone.extension.published, locale)}) {zone.extension.extended ? w.extended : w.dropped}.{" "}
                  <a href={zone.extension.url} rel="noopener nofollow" target="_blank">
                    {w.readIt}
                  </a>
                </li>
              ) : null}
            </ul>
          ) : (
            <p>{w.none}</p>
          )}

          {zone.answer.changesTitle && zone.answer.changes.length ? (
            <>
              <h3>{v.headings.zoneMeans}</h3>
              <ul>
                {zone.answer.changes.slice(0, 2).map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </>
          ) : null}
          <p>
            <Link href={zoneCheckerPath(locale)}>{v.checkerLink}</Link>
          </p>

          <h2 id="evolucio">{v.headings.series}</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{v.seriesNote}</caption>
              <thead>
                <tr>
                  {[v.cols.quarter, v.cols.town, v.cols.contracts, v.cols.comarca, v.cols.catalonia].map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.q}>
                    <th scope="row">{r.label}</th>
                    <td>{r.town}</td>
                    <td>{r.contracts}</td>
                    <td>{r.comarca}</td>
                    <td>{r.catalonia}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {v.comarcaIntro ? (
            <>
              <h2 id="comarca">{v.headings.comarca}</h2>
              <p>{v.comarcaIntro}</p>
              <div className="ci-table-scroll mt-4">
                <table className="ci-local-table">
                  <thead>
                    <tr>
                      {[v.comarcaCols.town, v.comarcaCols.rent, v.comarcaCols.contracts].map((h) => (
                        <th key={h} scope="col">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {comarca.map((c) => {
                      const pilot = pilotByIne.get(c.ine);
                      const shown = pilot ? displayTown(pilot, locale) : displayTown({ name: openDataName(c.name) }, locale);
                      return (
                        <tr key={c.ine}>
                          <th scope="row">
                            {pilot && pilot.slug !== town.slug ? <Link href={rentTownPath(locale, pilot.slug)}>{shown}</Link> : pilot ? <strong>{shown}</strong> : shown}
                          </th>
                          <td>{eur(c.rent, locale)}</td>
                          <td>{num(c.contracts, 0, locale)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          {near.length ? (
            <>
              <h2 id="altres">{v.headings.neighbours}</h2>
              <ul>
                {near.map((t) => (
                  <li key={t.slug}>
                    <Link href={rentTownPath(locale, t.slug)}>{displayTown(t, locale)}</Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <h2 id="eines">{v.headings.tools}</h2>
          <ul>
            <li>
              <Link href={rentCalcPath(locale)}>{v.rentCalc}</Link>
            </li>
            <li>
              <Link href={zoneCheckerPath(locale)}>{v.checkerLink}</Link>
            </li>
            {holidayHref ? (
              <li>
                <Link href={holidayHref}>{v.holidays}</Link>
              </li>
            ) : null}
            <li>
              <Link href={rentHubPath(locale)}>{v.hub}</Link>
            </li>
          </ul>

          <TownHub hub={townHub(town.slug, locale, "rent", today)} />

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

          <ShareBar locale={locale} path={path} title={v.h1} contentType="rent_prices_town" variant="full" />
        </div>
      </div>
    </article>
  );
}
