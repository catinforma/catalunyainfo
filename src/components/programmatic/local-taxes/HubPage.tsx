import Link from "next/link";

import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageByline } from "@/components/PageByline";
import { SourceMethod } from "@/components/SourceMethod";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { ShareBar } from "@/components/share/ShareBar";
import { calcPath } from "@/lib/programmatic/calculators/paths";
import { caAl, caDel, caEl } from "@/lib/programmatic/holidays/format";
import { HACIENDA_URBAN_QUOTE } from "@/lib/programmatic/local-taxes/checks";
import { displayTown, hubH1, money, rateText, words, yearNote } from "@/lib/programmatic/local-taxes/copy";
import { LT_AS_OF, SNAPSHOT, checkedSlugs, ltTowns } from "@/lib/programmatic/local-taxes/data";
import { LAW_QUOTE, TRLRHL, calcTowns, ltFaq, ltSourceMethod } from "@/lib/programmatic/local-taxes/page";
import { ltHubPath, ltTownPath } from "@/lib/programmatic/local-taxes/paths";
import type { LtLocale } from "@/lib/programmatic/local-taxes/types";

import { IbiCalculator } from "./IbiCalculator";
import { LtSources, Quote, hubCrumbs } from "./TownPage";

const L = <T,>(locale: LtLocale, v: Record<LtLocale, T>): T => v[locale];

/** The hub: the calculator, the 50 towns' 2026 rates and car tax, the means, how the IBI is worked out, 2027, FAQ, sources. */
export function LtHubPage({ locale }: { locale: LtLocale }) {
  const w = words(locale);
  const h1 = hubH1(locale);
  const path = ltHubPath(locale);
  const towns = ltTowns();
  const byRate = [...towns].sort((a, b) => b.ibi.urban - a.ibi.urban);
  const hi = byRate[0]!;
  const lo = byRate.at(-1)!;
  const R = (r: number) => rateText(r, locale);
  const M = (x: number) => money(x, locale);
  const cat = SNAPSHOT.catalonia;
  const checked = new Set(checkedSlugs());
  const faq = ltFaq(locale, null);
  const lead = L(locale, {
    ca: `El 2026, el tipus de l'IBI urbà dels ${towns.length} municipis més poblats de Catalunya va ${caDel(R(lo.ibi.urban))} (${displayTown(lo, locale)}) ${caAl(R(hi.ibi.urban))} (${displayTown(hi, locale)}); la mitjana dels ${cat.count} municipis catalans és ${caEl(R(cat.urban))}. Tria el teu municipi per veure'n els tipus, la quota de l'impost de circulació per cavalls i la comparació amb la comarca.`,
    es: `En 2026, el tipo del IBI urbano de los ${towns.length} municipios más poblados de Cataluña va del ${R(lo.ibi.urban)} (${displayTown(lo, locale)}) al ${R(hi.ibi.urban)} (${displayTown(hi, locale)}); la media de los ${cat.count} municipios catalanes es el ${R(cat.urban)}. Elige tu municipio para ver sus tipos, la cuota del impuesto de circulación por caballos y la comparación con la comarca.`,
    en: `In 2026 the urban IBI rate in Catalonia's ${towns.length} largest towns runs from ${R(lo.ibi.urban)} (${displayTown(lo, locale)}) to ${R(hi.ibi.urban)} (${displayTown(hi, locale)}); the mean of all ${cat.count} Catalan towns is ${R(cat.urban)}. Pick your town for its rates, the road tax by horsepower and the comparison with its comarca.`,
  });
  const cols = [w.cols.town, w.cols.comarca, w.cols.urban, w.cols.rustic, w.cols.car, w.facts.revision];

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={hubCrumbs(locale)} locale={locale} />
          <h1 className="ci-measure">{h1}</h1>
          <p className="ci-measure ci-lead mt-3 text-lg">{lead}</p>
          <p className="ci-measure mt-3 text-sm text-[var(--color-muted)]">{yearNote(locale, SNAPSHOT.readOn)}</p>
          <PageByline locale={locale} path={path} name={h1} reviewedOn={LT_AS_OF} />
          <ShareBar locale={locale} path={path} title={h1} contentType="local_taxes_hub" />
        </div>
      </header>
      <div className="ci-shell py-10">
        <div className="ci-prose">
          <IbiCalculator locale={locale} towns={calcTowns(locale)} initialSlug={towns[0]!.slug} cataloniaMean={cat.urban} />
          <SourceMethod spec={ltSourceMethod()} locale={locale} />

          <h2 id="municipis">{L(locale, { ca: "Els 50 municipis", es: "Los 50 municipios", en: "The 50 towns" })}</h2>
          <div className="ci-table-scroll mt-4">
            <table className="ci-local-table ci-stack-table">
              <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
                {L(locale, {
                  ca: "Del més poblat al menys. * Contrastat amb l'ordenança fiscal de l'ajuntament.",
                  es: "Del más poblado al menos. * Contrastado con la ordenanza fiscal del ayuntamiento.",
                  en: "Largest first. * Checked against the council's tax ordinance.",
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
                {towns.map((t) => (
                  <tr key={t.slug}>
                    <th scope="row" data-label={cols[0]}>
                      <Link href={ltTownPath(locale, t.slug)}>{displayTown(t, locale)}</Link>
                      {checked.has(t.slug) ? " *" : ""}
                    </th>
                    <td data-label={cols[1]}>{t.comarca}</td>
                    <td data-label={cols[2]}>{R(t.ibi.urban)}</td>
                    <td data-label={cols[3]}>{R(t.ibi.rustic)}</td>
                    <td data-label={cols[4]}>{M(t.ivtm.cars[1])}</td>
                    <td data-label={cols[5]}>{t.ibi.revisionYear ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 id="com-es-calcula">{L(locale, { ca: "Com es calcula l'IBI", es: "Cómo se calcula el IBI", en: "How the IBI is worked out" })}</h2>
          <p>
            {L(locale, {
              ca: "La quota íntegra és la base liquidable (el valor cadastral, menys la reducció dels nou anys posteriors a una revisió) pel tipus que fixa l'ajuntament. Després s'hi resten les bonificacions de l'ordenança. La calculadora fa aquesta multiplicació amb el tipus urbà de l'ús residencial del 2026.",
              es: "La cuota íntegra es la base liquidable (el valor catastral, menos la reducción de los nueve años posteriores a una revisión) por el tipo que fija el ayuntamiento. Después se restan las bonificaciones de la ordenanza. La calculadora hace esta multiplicación con el tipo urbano del uso residencial de 2026.",
              en: "The gross tax is the taxable base (the cadastral value, less the reduction of the nine years after a revaluation) times the rate the council sets. The ordinance's rebates then come off. The calculator does that multiplication with the 2026 residential urban rate.",
            })}
          </p>
          {/* Ad between two quiet blocks (text paragraph above, legal quote below), away from the linked town table (ads-adjacency). */}
          <AdSlot kind="top" locale={locale} path={path} />
          <Quote text={LAW_QUOTE.cuota} href={TRLRHL.url} label={L(locale, { ca: "Llei d'hisendes locals, art. 71.1 (BOE)", es: "Ley de Haciendas Locales, art. 71.1 (BOE)", en: "Local Finance Act, art. 71.1 (BOE)" })} lang="es" />
          <Quote text={LAW_QUOTE.reduction} href={TRLRHL.url} label={L(locale, { ca: "Llei d'hisendes locals, art. 68.1 (BOE)", es: "Ley de Haciendas Locales, art. 68.1 (BOE)", en: "Local Finance Act, art. 68.1 (BOE)" })} lang="es" />
          <Quote text={LAW_QUOTE.differentiated} href={TRLRHL.url} label={L(locale, { ca: "Llei d'hisendes locals, art. 72.4 (BOE)", es: "Ley de Haciendas Locales, art. 72.4 (BOE)", en: "Local Finance Act, art. 72.4 (BOE)" })} lang="es" />
          <p>
            {L(locale, {
              ca: "Si vens o hereves un pis, l'altre impost municipal és la plusvàlua:",
              es: "Si vendes o heredas un piso, el otro impuesto municipal es la plusvalía:",
              en: "If you sell or inherit a flat, the other municipal tax is the plusvalía:",
            })}{" "}
            <Link href={calcPath("plusvalia", locale)}>{L(locale, { ca: "calculadora de la plusvàlua municipal", es: "calculadora de la plusvalía municipal", en: "plusvalía tax calculator" })}</Link>.
          </p>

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
            <LtSources locale={locale} />
            <Quote text={HACIENDA_URBAN_QUOTE} href={SNAPSHOT.source.portal} label={L(locale, { ca: "Ministerio de Hacienda, consulta d'informació impositiva municipal (en castellà)", es: "Ministerio de Hacienda, consulta de información impositiva municipal", en: "Ministerio de Hacienda, municipal tax information (in Spanish)" })} lang="es" />
            <SourcesPolicyLink locale={locale} />
          </section>
          <ShareBar locale={locale} path={path} title={h1} contentType="local_taxes_hub" variant="full" />
        </div>
      </div>
    </article>
  );
}
