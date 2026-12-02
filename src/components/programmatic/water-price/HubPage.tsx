import Link from "next/link";

import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageByline } from "@/components/PageByline";
import { SourceMethod } from "@/components/SourceMethod";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { ShareBar } from "@/components/share/ShareBar";
import { caAl, caDel, caEl } from "@/lib/programmatic/holidays/format";
import { caStart } from "@/lib/programmatic/holidays/names";
import { displayTown, hubH1, m3Num, money, perM3, signedPct, words, yearNote } from "@/lib/programmatic/water-price/copy";
import { SNAPSHOT, WP_AS_OF, cataloniaMean, change, latest, monthlyCost, rankedTowns } from "@/lib/programmatic/water-price/data";
import { ACA, ACA_QUOTE, wpFaq, wpSourceMethod } from "@/lib/programmatic/water-price/page";
import { wpHubPath, wpTownPath } from "@/lib/programmatic/water-price/paths";
import type { WpLocale, WpPlace } from "@/lib/programmatic/water-price/types";

import { Quote, Table, WpSources, hubCrumbs } from "./TownPage";

const L = <T,>(locale: WpLocale, v: Record<WpLocale, T>): T => v[locale];

/** The hub: the 50 towns ranked by 2026 price, the Catalan mean and series, the dearest and cheapest of all 947, how the price is made, FAQ, sources. */
export function WpHubPage({ locale }: { locale: WpLocale }) {
  const w = words(locale);
  const h1 = hubH1(locale);
  const path = wpHubPath(locale);
  const ranked = rankedTowns();
  const hi = ranked[0]!;
  const lo = ranked.at(-1)!;
  const P = (x: number) => perM3(x, locale);
  const N = (x: number) => m3Num(x, locale);
  const M = (x: number) => money(x, locale);
  const cat = cataloniaMean();
  const first = cataloniaMean(SNAPSHOT.firstYear);
  const prev = cataloniaMean(SNAPSHOT.year - 1);
  const faq = wpFaq(locale, null);
  const years = Object.keys(SNAPSHOT.catalonia).map(Number).sort((a, b) => b - a);
  const placeName = (p: WpPlace) => caStart(p.name);
  const lead = L(locale, {
    ca: `El 2026, l'aigua d'ús domèstic dels ${ranked.length} municipis més poblats de Catalunya va ${caDel(P(latest(lo).total))} (${displayTown(lo, locale)}) ${caAl(P(latest(hi).total))} (${displayTown(hi, locale)}), sense IVA. La mitjana dels ${cat.count} municipis catalans és ${caEl(P(cat.total))}: ${M(monthlyCost(cat.total))} al mes per a una llar de tres persones que gasta 12 m³.`,
    es: `En 2026, el agua de uso doméstico de los ${ranked.length} municipios más poblados de Cataluña va de ${P(latest(lo).total)} (${displayTown(lo, locale)}) a ${P(latest(hi).total)} (${displayTown(hi, locale)}), sin IVA. La media de los ${cat.count} municipios catalanes es ${P(cat.total)}: ${M(monthlyCost(cat.total))} al mes para un hogar de tres personas que gasta 12 m³.`,
    en: `In 2026 household water in Catalonia's ${ranked.length} largest towns costs from ${P(latest(lo).total)} (${displayTown(lo, locale)}) to ${P(latest(hi).total)} (${displayTown(hi, locale)}), before VAT. The mean of all ${cat.count} Catalan towns is ${P(cat.total)}: ${M(monthlyCost(cat.total))} a month for a three-person home using 12 m³.`,
  });
  const cols = [w.cols.rank, w.cols.town, w.cols.comarca, w.cols.supply, w.cols.canon, w.cols.sewer, w.cols.total, w.cols.month];
  const vsPrev = change(prev.total, cat.total);
  const vsFirst = change(first.total, cat.total);

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={hubCrumbs(locale)} locale={locale} />
          <h1 className="ci-measure">{h1}</h1>
          <p className="ci-measure ci-lead mt-3 text-lg">{lead}</p>
          <p className="ci-measure mt-3 text-sm text-[var(--color-muted)]">{yearNote(locale, SNAPSHOT.readOn, SNAPSHOT.rowsUpdatedOn)}</p>
          <PageByline locale={locale} path={path} name={h1} reviewedOn={WP_AS_OF} />
          <ShareBar locale={locale} path={path} title={h1} contentType="water_price_hub" />
        </div>
      </header>
      <div className="ci-shell py-10">
        <div className="ci-prose">
          <SourceMethod spec={wpSourceMethod()} locale={locale} />

          <h2 id="municipis">{L(locale, { ca: "Els 50 municipis, del més car al més barat", es: "Los 50 municipios, del más caro al más barato", en: "The 50 towns, dearest first" })}</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table ci-stack-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
                {L(locale, {
                  ca: "€/m³ sense IVA, tarifes de l'1 de gener de 2026. La factura és per a 12 m³ al mes.",
                  es: "€/m³ sin IVA, tarifas del 1 de enero de 2026. La factura es para 12 m³ al mes.",
                  en: "€/m³ before VAT, tariffs on 1 January 2026. The bill is for 12 m³ a month.",
                })}
              </caption>
              <thead>
                <tr>
                  {cols.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ranked.map((t, i) => {
                  const y = latest(t);
                  const rank = 1 + ranked.slice(0, i).filter((x) => latest(x).total > y.total).length;
                  return (
                    <tr key={t.slug}>
                      <td data-label={cols[0]}>{rank}</td>
                      <th scope="row" data-label={cols[1]}>
                        <Link href={wpTownPath(locale, t.slug)}>{displayTown(t, locale)}</Link>
                      </th>
                      <td data-label={cols[2]}>{t.comarca}</td>
                      <td data-label={cols[3]}>{N(y.supply)}</td>
                      <td data-label={cols[4]}>{N(y.canon)}</td>
                      <td data-label={cols[5]}>{N(y.sewer)}</td>
                      <td data-label={cols[6]}>
                        <strong>{N(y.total)}</strong>
                      </td>
                      <td data-label={cols[7]}>{M(monthlyCost(y.total))}</td>
                    </tr>
                  );
                })}
                <tr>
                  <td data-label={cols[0]}>—</td>
                  <th scope="row" data-label={cols[1]}>
                    {L(locale, { ca: `Mitjana de Catalunya (${cat.count})`, es: `Media de Cataluña (${cat.count})`, en: `Catalan mean (${cat.count})` })}
                  </th>
                  <td data-label={cols[2]}>—</td>
                  <td data-label={cols[3]}>{N(cat.supply)}</td>
                  <td data-label={cols[4]}>{N(cat.canon)}</td>
                  <td data-label={cols[5]}>{N(cat.sewer)}</td>
                  <td data-label={cols[6]}>
                    <strong>{N(cat.total)}</strong>
                  </td>
                  <td data-label={cols[7]}>{M(monthlyCost(cat.total))}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2 id="evolucio">{L(locale, { ca: "La mitjana catalana, 2017-2026", es: "La media catalana, 2017-2026", en: "The Catalan mean, 2017-2026" })}</h2>
          <p>
            {L(locale, {
              ca: `La mitjana simple dels municipis catalans ha passat de ${P(first.total)} el ${SNAPSHOT.firstYear} a ${P(cat.total)} el ${SNAPSHOT.year} (${signedPct(vsFirst.pct ?? 0, locale)}); només del 2025 al 2026, ${signedPct(vsPrev.pct ?? 0, locale)}. La mediana del 2026 és de ${P(SNAPSHOT.median[String(SNAPSHOT.year)]!)}.`,
              es: `La media simple de los municipios catalanes ha pasado de ${P(first.total)} en ${SNAPSHOT.firstYear} a ${P(cat.total)} en ${SNAPSHOT.year} (${signedPct(vsFirst.pct ?? 0, locale)}); solo de 2025 a 2026, ${signedPct(vsPrev.pct ?? 0, locale)}. La mediana de 2026 es de ${P(SNAPSHOT.median[String(SNAPSHOT.year)]!)}.`,
              en: `The plain mean of Catalan towns went from ${P(first.total)} in ${SNAPSHOT.firstYear} to ${P(cat.total)} in ${SNAPSHOT.year} (${signedPct(vsFirst.pct ?? 0, locale)}); from 2025 to 2026 alone, ${signedPct(vsPrev.pct ?? 0, locale)}. The 2026 median is ${P(SNAPSHOT.median[String(SNAPSHOT.year)]!)}.`,
            })}
          </p>
          <Table
            cols={[w.cols.year, w.cols.supply, w.cols.canon, w.cols.sewer, w.cols.total]}
            caption={L(locale, { ca: "Mitjana simple de tots els municipis, €/m³ sense IVA", es: "Media simple de todos los municipios, €/m³ sin IVA", en: "Plain mean of all towns, €/m³ before VAT" })}
            rows={years.map((yr) => {
              const m = cataloniaMean(yr);
              return [String(yr), N(m.supply), N(m.canon), N(m.sewer), N(m.total)];
            })}
          />

          <h2 id="extrems">{L(locale, { ca: "Els més cars i els més barats de Catalunya", es: "Los más caros y los más baratos de Cataluña", en: "Catalonia's dearest and cheapest" })}</h2>
          <Table
            cols={[w.cols.town, w.cols.comarca, w.cols.total]}
            caption={L(locale, { ca: "Els 5 més cars dels 947 municipis el 2026", es: "Los 5 más caros de los 947 municipios en 2026", en: "The 5 dearest of the 947 towns in 2026" })}
            rows={SNAPSHOT.dearest.map((p) => [placeName(p), p.comarca, P(p.total)])}
          />
          <Table
            cols={[w.cols.town, w.cols.comarca, w.cols.total]}
            caption={L(locale, { ca: "Els 5 més barats amb tarifa de subministrament", es: "Los 5 más baratos con tarifa de suministro", en: "The 5 cheapest with a supply tariff" })}
            rows={SNAPSHOT.cheapest.map((p) => [placeName(p), p.comarca, P(p.total)])}
          />
          <p>
            {L(locale, {
              ca: `${SNAPSHOT.zeroSupply} municipis no hi tenen cap tarifa de subministrament per metre cúbic (0 €/m³): el seu preu és gairebé només el cànon, i per això no surten a la llista dels més barats.`,
              es: `${SNAPSHOT.zeroSupply} municipios no tienen ninguna tarifa de suministro por metro cúbico (0 €/m³): su precio es casi solo el canon, y por eso no salen en la lista de los más baratos.`,
              en: `${SNAPSHOT.zeroSupply} towns have no supply tariff per cubic metre (€0/m³): their price is little more than the water tax, so they are left out of the cheapest list.`,
            })}
          </p>
          {/* Ad between two quiet blocks (text paragraph above, the ACA quote below), away from the linked town table and the FAQ (ads-adjacency). */}
          <AdSlot kind="top" locale={locale} path={path} />
          <Quote text={ACA_QUOTE.who} href={ACA.byTown} locale={locale} />

          <h2 id="com-es-forma">{L(locale, { ca: "De què està fet el preu", es: "De qué está hecho el precio", en: "What the price is made of" })}</h2>
          <p>
            {L(locale, {
              ca: `Tres parts: el subministrament (la tarifa de l'aigua, que fixa cada ajuntament), el cànon de l'aigua (de la Generalitat; ${caEl(P(SNAPSHOT.canonGroups[0]!.canon))} a ${SNAPSHOT.canonGroups[0]!.count} municipis el 2026) i el clavegueram (taxa municipal). L'ACA les calcula per a una llar de tres persones que gasta 12 m³ al mes, amb les quotes fixes repartides en aquests 12 m³, i sense IVA.`,
              es: `Tres partes: el suministro (la tarifa del agua, que fija cada ayuntamiento), el canon del agua (de la Generalitat; ${P(SNAPSHOT.canonGroups[0]!.canon)} en ${SNAPSHOT.canonGroups[0]!.count} municipios en 2026) y el alcantarillado (tasa municipal). La ACA las calcula para un hogar de tres personas que gasta 12 m³ al mes, con las cuotas fijas repartidas en esos 12 m³, y sin IVA.`,
              en: `Three parts: supply (the water tariff, set by each council), the water tax (cànon, the Generalitat's; ${P(SNAPSHOT.canonGroups[0]!.canon)} in ${SNAPSHOT.canonGroups[0]!.count} towns in 2026) and sewerage (a council fee). The Agency works them out for a three-person home using 12 m³ a month, fixed charges spread over those 12 m³, before VAT.`,
            })}
          </p>
          <Quote text={ACA_QUOTE.canon} href={ACA.composition} locale={locale} />
          <Quote text={ACA_QUOTE.vat} href={ACA.composition} locale={locale} />

          <h2 id="preguntes">{w.faqH2}</h2>
          {faq.map((f) => (
            <section key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </section>
          ))}

          <section className="mt-12" aria-labelledby="fonts">
            <h2 id="fonts" className="font-sans text-base font-semibold">
              {w.sourcesH2}
            </h2>
            <WpSources locale={locale} />
            <Quote text={ACA_QUOTE.dataset} href={SNAPSHOT.source.url} locale={locale} />
            <SourcesPolicyLink locale={locale} />
          </section>
          <ShareBar locale={locale} path={path} title={h1} contentType="water_price_hub" variant="full" />
        </div>
      </div>
    </article>
  );
}
