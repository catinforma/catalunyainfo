import Link from "next/link";
import type { ReactNode } from "react";

import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { PageByline } from "@/components/PageByline";
import { SourceMethod } from "@/components/SourceMethod";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { TownHub } from "@/components/TownHub";
import { ShareBar } from "@/components/share/ShareBar";
import { townHub } from "@/lib/engagement/town-hub";
import { getMessages } from "@/lib/i18n";
import { caEl } from "@/lib/programmatic/holidays/format";
import { caA, caDe, caStart } from "@/lib/programmatic/holidays/names";
import { reservoirHubPath } from "@/lib/programmatic/reservoirs/paths";
import {
  caDeComarca,
  comarcaText,
  dayText,
  displayTown,
  m3Num,
  managementText,
  money,
  pctText,
  perM3,
  signedPct,
  signedPerM3,
  townH1,
  townLead,
  townName,
  words,
  yearNote,
} from "@/lib/programmatic/water-price/copy";
import { REFERENCE_M3, SNAPSHOT, WP_AS_OF, canonShare, cataloniaMean, change, latest, monthlyCost, neighbours, pilotRank, sameTariff, yearOf, yearlyCost } from "@/lib/programmatic/water-price/data";
import { ACA, ACA_QUOTE, wpFaq, wpSourceMethod } from "@/lib/programmatic/water-price/page";
import { wpHubPath, wpTownPath } from "@/lib/programmatic/water-price/paths";
import type { WpLocale, WpTown } from "@/lib/programmatic/water-price/types";

export const HUB_CRUMB: Record<WpLocale, string> = { ca: "Preu de l'aigua", es: "Precio del agua", en: "Water price" };

export function hubCrumbs(locale: WpLocale): Crumb[] {
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: HUB_CRUMB[locale], href: wpHubPath(locale) },
  ];
}

export function townCrumbs(t: WpTown, locale: WpLocale): Crumb[] {
  return [...hubCrumbs(locale), { label: displayTown(t, locale), href: wpTownPath(locale, t.slug) }];
}

const L = <T,>(locale: WpLocale, v: Record<WpLocale, T>): T => v[locale];

export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener nofollow" target="_blank">
      {children}
    </a>
  );
}

/** A quote of an ACA page (Catalan, as published). */
export function Quote({ text, href, locale }: { text: string; href: string; locale: WpLocale }) {
  return (
    <blockquote lang="ca">
      <p>«{text}»</p>
      <footer className="text-sm">
        <Ext href={href}>{L(locale, { ca: "Agència Catalana de l'Aigua", es: "Agència Catalana de l'Aigua (en catalán)", en: "Catalan Water Agency (in Catalan)" })}</Ext>
      </footer>
    </blockquote>
  );
}

/** The sources list shared by the hub and the town pages. */
export function WpSources({ locale }: { locale: WpLocale }) {
  const s = SNAPSHOT.source;
  return (
    <ol className="ci-sources mt-3">
      <li>
        <Ext href={s.url}>{s.name}</Ext>
        <span className="text-[var(--color-muted)]">
          {" "}
          — Generalitat de Catalunya. Departament de {s.department}. {s.publisher}.{" "}
          {L(locale, {
            ca: `Dades obertes, actualitzades ${caEl(dayText(SNAPSHOT.rowsUpdatedOn, locale))}, llegides ${caEl(dayText(SNAPSHOT.readOn, locale))}.`,
            es: `Datos abiertos, actualizados el ${dayText(SNAPSHOT.rowsUpdatedOn, locale)}, leídos el ${dayText(SNAPSHOT.readOn, locale)}.`,
            en: `Open data, updated on ${dayText(SNAPSHOT.rowsUpdatedOn, locale)}, read on ${dayText(SNAPSHOT.readOn, locale)}.`,
          })}
        </span>
      </li>
      <li>
        <Ext href={ACA.composition}>{L(locale, { ca: "ACA: preu de l'aigua, composició, serveis i altres conceptes", es: "ACA: precio del agua, composición, servicios y otros conceptos (en catalán)", en: "ACA: water price, composition and services (in Catalan)" })}</Ext>
      </li>
      <li>
        <Ext href={ACA.byTown}>{L(locale, { ca: "ACA: preu per municipis i evolució (simulador de la factura)", es: "ACA: precio por municipios y evolución (simulador de la factura, en catalán)", en: "ACA: price by town and trend (bill simulator, in Catalan)" })}</Ext>
      </li>
      <li>
        <Ext href={ACA.socialCanon}>{L(locale, { ca: "ACA: tarifa social del cànon de l'aigua", es: "ACA: tarifa social del canon del agua (en catalán)", en: "ACA: social tariff of the water tax (in Catalan)" })}</Ext>
      </li>
    </ol>
  );
}

export function Table({ cols, rows, caption }: { cols: string[]; rows: (string | ReactNode)[][]; caption?: string }) {
  return (
    <div className="ci-table-scroll mt-4">
      <table className="ci-local-table ci-stack-table">
        {caption ? <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{caption}</caption> : null}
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
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row" className="font-normal" data-label={cols[0]}>
                {r[0]}
              </th>
              {r.slice(1).map((cell, j) => (
                <td key={j} data-label={cols[j + 1]}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** "1r", "2n", "3r", "4t", "5è"… */
export function caOrdinal(n: number): string {
  return n === 1 || n === 3 ? `${n}r` : n === 2 ? `${n}n` : n === 4 ? `${n}t` : `${n}è`;
}

/** "1st", "2nd", "3rd", "11th", "22nd". */
export function enOrdinal(n: number): string {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

/** "el 12è més car" / "el 12.º más caro" / "the 12th dearest". */
export function rankText(rank: number, locale: WpLocale): string {
  return L(locale, { ca: `${caEl(caOrdinal(rank))} més car`, es: `el ${rank}.º más caro`, en: `the ${enOrdinal(rank)} dearest` });
}

const pctOf = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 1000) / 10 : 0);

/** One town: the answer, breakdown, the 12 m³ bill, the series, comparison, operator, social tariff, neighbours, 2027, FAQ, sources. */
export function WpTownPage({ town, locale, today }: { town: WpTown; locale: WpLocale; today: string }) {
  const w = words(locale);
  const n = townName(town, locale);
  const h1 = townH1(town, locale);
  const path = wpTownPath(locale, town.slug);
  const y = latest(town);
  const prev = yearOf(town, SNAPSHOT.year - 1);
  const first = town.series[0]!;
  const month = monthlyCost(y.total);
  const yearCost = yearlyCost(y.total);
  const P = (x: number) => perM3(x, locale);
  const N = (x: number) => m3Num(x, locale);
  const M = (x: number) => money(x, locale);
  const pct = (x: number) => pctText(x, locale);
  const cat = cataloniaMean();
  const catPrev = cataloniaMean(SNAPSHOT.year - 1);
  const median = SNAPSHOT.median[String(SNAPSHOT.year)]!;
  const comarca = SNAPSHOT.comarques[town.comarca]!;
  const cm = comarca.mean[String(SNAPSHOT.year)]!;
  const vsPrev = prev ? change(prev.total, y.total) : null;
  const vsFirst = change(first.total, y.total);
  const catVsPrev = change(catPrev.total, cat.total);
  const vsCat = change(cat.total, y.total);
  const near = neighbours(town);
  const twins = sameTariff(town);
  const pilot = pilotRank(town.slug);
  const faq = wpFaq(locale, town);
  const C = capital;
  const canonPrev = prev?.canon ?? null;
  const shareCanon = canonShare(y.canon);

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={townCrumbs(town, locale)} locale={locale} />
          <h1 className="ci-measure">{h1}</h1>
          <p className="ci-measure ci-lead mt-3 text-lg">
            <strong>{townLead(town, locale, y, month)}</strong>
          </p>
          <dl className="ci-facts ci-measure mt-5">
            <div className="contents">
              <dt>{w.facts.total}</dt>
              <dd>{P(y.total)}</dd>
            </div>
            <div className="contents">
              <dt>{w.facts.month}</dt>
              <dd>{M(month)}</dd>
            </div>
            {vsPrev ? (
              <div className="contents">
                <dt>{w.facts.change}</dt>
                <dd>
                  {signedPerM3(vsPrev.eur, locale)}
                  {vsPrev.pct !== null ? ` (${signedPct(vsPrev.pct, locale)})` : ""}
                </dd>
              </div>
            ) : null}
            <div className="contents">
              <dt>{w.facts.rank}</dt>
              <dd>
                {L(locale, {
                  ca: `${town.rankCatalonia.rank} de ${town.rankCatalonia.of} (1 = el més car)`,
                  es: `${town.rankCatalonia.rank} de ${town.rankCatalonia.of} (1 = el más caro)`,
                  en: `${town.rankCatalonia.rank} of ${town.rankCatalonia.of} (1 = dearest)`,
                })}
              </dd>
            </div>
          </dl>
          <p className="ci-measure mt-3 text-sm text-[var(--color-muted)]">{yearNote(locale, SNAPSHOT.readOn, SNAPSHOT.rowsUpdatedOn)}</p>
          <PageByline locale={locale} path={path} name={h1} reviewedOn={WP_AS_OF} />
          <ShareBar locale={locale} path={path} title={h1} contentType="water_price_town" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <SourceMethod spec={wpSourceMethod()} locale={locale} />

          <h2 id="desglossament">{w.breakdownH2}</h2>
          <Table
            cols={[w.cols.part, w.cols.price, w.cols.share]}
            rows={[
              [w.supply, N(y.supply), pct(pctOf(y.supply, y.total))],
              [w.canon, N(y.canon), pct(pctOf(y.canon, y.total))],
              [w.sewer, N(y.sewer), pct(pctOf(y.sewer, y.total))],
              [<strong key="t">{w.total}</strong>, <strong key="v">{N(y.total)}</strong>, pct(100)],
            ]}
          />
          <p>
            {L(locale, {
              ca: `El subministrament i el clavegueram els fixa l'ajuntament (o l'ens que gestiona el servei); el cànon és de la Generalitat. ${caStart(caA(n))}, el cànon és de ${P(y.canon)}, el mateix que en ${shareCanon} dels ${cat.count} municipis catalans${canonPrev !== null && canonPrev !== y.canon ? ` (el 2025 era de ${P(canonPrev)})` : ""}. ${y.sewer === 0 ? "L'ACA no hi compta cap taxa de clavegueram per metre cúbic: si l'ajuntament la cobra, és sobre una altra base i no entra en aquest preu." : `El clavegueram, ${P(y.sewer)}, va lligat al consum.`}`,
              es: `El suministro y el alcantarillado los fija el ayuntamiento (o el ente que gestiona el servicio); el canon es de la Generalitat. En ${n}, el canon es de ${P(y.canon)}, el mismo que en ${shareCanon} de los ${cat.count} municipios catalanes${canonPrev !== null && canonPrev !== y.canon ? ` (en 2025 era de ${P(canonPrev)})` : ""}. ${y.sewer === 0 ? "La ACA no cuenta ninguna tasa de alcantarillado por metro cúbico: si el ayuntamiento la cobra, es sobre otra base y no entra en este precio." : `El alcantarillado, ${P(y.sewer)}, va ligado al consumo.`}`,
              en: `Supply and sewerage are set by the council (or the body that runs the service); the water tax is the Generalitat's. In ${n} the tax is ${P(y.canon)}, the same as in ${shareCanon} of Catalonia's ${cat.count} towns${canonPrev !== null && canonPrev !== y.canon ? ` (${P(canonPrev)} in 2025)` : ""}. ${y.sewer === 0 ? "The Agency counts no sewerage fee per cubic metre here: if the council charges one, it is on another base and is not part of this price." : `Sewerage, ${P(y.sewer)}, is charged by consumption.`}`,
            })}
          </p>
          <Quote text={ACA_QUOTE.who} href={ACA.byTown} locale={locale} />

          <h2 id="factura">{w.billH2}</h2>
          <p>
            {L(locale, {
              ca: `${REFERENCE_M3} m³ × ${P(y.total)} = ${M(month)} al mes, sense IVA. En un any (12 mesos), ${M(yearCost)}. Amb la mitjana de Catalunya (${P(cat.total)}) serien ${M(monthlyCost(cat.total))} al mes.`,
              es: `${REFERENCE_M3} m³ × ${P(y.total)} = ${M(month)} al mes, sin IVA. En un año (12 meses), ${M(yearCost)}. Con la media de Cataluña (${P(cat.total)}) serían ${M(monthlyCost(cat.total))} al mes.`,
              en: `${REFERENCE_M3} m³ × ${P(y.total)} = ${M(month)} a month, before VAT. Over a year (12 months), ${M(yearCost)}. At the Catalan mean (${P(cat.total)}) it would be ${M(monthlyCost(cat.total))} a month.`,
            })}
          </p>
          <p>
            {L(locale, {
              ca: "Aquest import només val per a 12 m³ al mes, la llar de tres persones que l'ACA pren de referència: el preu ja hi reparteix les quotes fixes i els trams. Si gastes menys, cada metre cúbic et surt més car; si gastes més, entres en trams més cars. Per a un altre consum, fes servir el",
              es: "Este importe solo vale para 12 m³ al mes, el hogar de tres personas que la ACA toma de referencia: el precio ya reparte las cuotas fijas y los tramos. Si gastas menos, cada metro cúbico te sale más caro; si gastas más, entras en tramos más caros. Para otro consumo, usa el",
              en: "This amount only holds for 12 m³ a month, the three-person home the Agency uses as reference: the price already spreads the fixed charges and the bands. Use less and each cubic metre costs more; use more and you reach dearer bands. For any other use, try the",
            })}{" "}
            <Ext href={ACA.byTown}>{L(locale, { ca: "simulador de l'ACA", es: "simulador de la ACA", en: "Agency's simulator" })}</Ext>.
          </p>
          {/* Ad between two quiet blocks (text above, the ACA quote below), away from tables of links and the FAQ (ads-adjacency). */}
          <AdSlot kind="top" locale={locale} path={path} />
          <Quote text={ACA_QUOTE.fixed} href={ACA.bill} locale={locale} />

          <h2 id="evolucio">{w.seriesH2}</h2>
          {vsPrev ? (
            <p>
              {L(locale, {
                  ca: `Del 2025 al 2026 el preu ${caDe(n)} ha passat de ${P(prev!.total)} a ${P(y.total)} (${signedPerM3(vsPrev.eur, locale)}${vsPrev.pct !== null ? `, ${signedPct(vsPrev.pct, locale)}` : ""}); la mitjana catalana, ${signedPct(catVsPrev.pct ?? 0, locale)}. Des del ${first.year}, ${signedPct(vsFirst.pct ?? 0, locale)}.`,
                  es: `De 2025 a 2026 el precio en ${n} ha pasado de ${P(prev!.total)} a ${P(y.total)} (${signedPerM3(vsPrev.eur, locale)}${vsPrev.pct !== null ? `, ${signedPct(vsPrev.pct, locale)}` : ""}); la media catalana, ${signedPct(catVsPrev.pct ?? 0, locale)}. Desde ${first.year}, ${signedPct(vsFirst.pct ?? 0, locale)}.`,
                  en: `From 2025 to 2026 ${n}'s price went from ${P(prev!.total)} to ${P(y.total)} (${signedPerM3(vsPrev.eur, locale)}${vsPrev.pct !== null ? `, ${signedPct(vsPrev.pct, locale)}` : ""}); the Catalan mean, ${signedPct(catVsPrev.pct ?? 0, locale)}. Since ${first.year}, ${signedPct(vsFirst.pct ?? 0, locale)}.`,
              })}
            </p>
          ) : null}
          <Table
            cols={[w.cols.year, w.cols.supply, w.cols.canon, w.cols.sewer, w.cols.total, w.cols.catMean]}
            caption={L(locale, { ca: "€/m³ sense IVA, tarifes de l'1 de gener", es: "€/m³ sin IVA, tarifas del 1 de enero", en: "€/m³ before VAT, tariffs on 1 January" })}
            rows={[...town.series].reverse().map((r) => [String(r.year), N(r.supply), N(r.canon), N(r.sewer), N(r.total), N(cataloniaMean(r.year).total)])}
          />
          <p className="text-sm text-[var(--color-muted)]">
            {L(locale, {
              ca: "Les reserves d'aigua no canvien la tarifa de l'any, que és la de l'1 de gener; com estan els pantans avui:",
              es: "Las reservas de agua no cambian la tarifa del año, que es la del 1 de enero; cómo están los pantanos hoy:",
              en: "Water reserves do not change the year's tariff, which is the one in force on 1 January; how the reservoirs stand today:",
            })}{" "}
            <Link href={reservoirHubPath(locale)}>{L(locale, { ca: "embassaments de Catalunya", es: "embalses de Cataluña", en: "Catalonia's reservoirs" })}</Link>.
          </p>

          <h2 id="comparacio">{w.compareH2}</h2>
          <Table
            cols={[w.cols.place, w.cols.total, w.cols.month]}
            rows={[
              [displayTown(town, locale), P(y.total), M(month)],
              [`${C(comarcaText(town.comarca, locale))} (${w.meanOf(cm.count)})`, P(cm.total), M(monthlyCost(cm.total))],
              [`${w.catalonia} (${w.meanOf(cat.count)})`, P(cat.total), M(monthlyCost(cat.total))],
              [L(locale, { ca: `${w.catalonia} (mediana)`, es: `${w.catalonia} (mediana)`, en: `${w.catalonia} (median)` }), P(median), M(monthlyCost(median))],
            ]}
          />
          <p>
            {L(locale, {
              ca: `${C(n)} és ${rankText(town.rankCatalonia.rank, "ca")} dels ${town.rankCatalonia.of} municipis catalans, ${rankText(town.rankComarca.rank, "ca")} dels ${town.rankComarca.of} ${caDeComarca(town.comarca)} i ${rankText(pilot.rank, "ca")} dels ${pilot.of} més poblats. Paga ${vsCat.eur >= 0 ? `${P(vsCat.eur)} més` : `${P(-vsCat.eur)} menys`} per metre cúbic que la mitjana catalana. A la comarca, el més car és ${comarca.dearest.name} (${P(comarca.dearest.total)}) i el més barat, ${comarca.cheapest.name} (${P(comarca.cheapest.total)}).`,
              es: `${n} es ${rankText(town.rankCatalonia.rank, "es")} de los ${town.rankCatalonia.of} municipios catalanes, ${rankText(town.rankComarca.rank, "es")} de los ${town.rankComarca.of} de la comarca (${town.comarca}) y ${rankText(pilot.rank, "es")} de los ${pilot.of} más poblados. Paga ${vsCat.eur >= 0 ? `${P(vsCat.eur)} más` : `${P(-vsCat.eur)} menos`} por metro cúbico que la media catalana. En la comarca, el más caro es ${C(comarca.dearest.name)} (${P(comarca.dearest.total)}) y el más barato, ${C(comarca.cheapest.name)} (${P(comarca.cheapest.total)}).`,
              en: `${n} is ${rankText(town.rankCatalonia.rank, "en")} of Catalonia's ${town.rankCatalonia.of} towns, ${rankText(town.rankComarca.rank, "en")} of the ${town.rankComarca.of} in ${town.comarca} and ${rankText(pilot.rank, "en")} of the ${pilot.of} largest. It pays ${vsCat.eur >= 0 ? `${P(vsCat.eur)} more` : `${P(-vsCat.eur)} less`} per cubic metre than the Catalan mean. In the comarca the dearest is ${C(comarca.dearest.name)} (${P(comarca.dearest.total)}) and the cheapest ${C(comarca.cheapest.name)} (${P(comarca.cheapest.total)}).`,
            })}
          </p>
          {twins.length ? (
            <p>
              {L(locale, {
                ca: `La mateixa tarifa de subministrament (${N(y.supply)} €/m³, ${town.operator}) la tenen ${twins.length} municipis més del pilot: ${twins.map((x) => townName(x, "ca")).join(", ")}. Hi canvia el clavegueram de cada ajuntament.`,
                es: `La misma tarifa de suministro (${N(y.supply)} €/m³, ${town.operator}) la tienen ${twins.length} municipios más del piloto: ${twins.map((x) => townName(x, "es")).join(", ")}. Cambia el alcantarillado de cada ayuntamiento.`,
                en: `The same supply tariff (${N(y.supply)} €/m³, ${town.operator}) applies in ${twins.length} more pilot towns: ${twins.map((x) => townName(x, "en")).join(", ")}. What changes is each council's sewerage fee.`,
              })}
            </p>
          ) : null}

          <h2 id="gestora">{w.operatorH2}</h2>
          <ul>
            <li>
              {L(locale, { ca: "Empresa o ens que subministra l'aigua (el que té més abonats al nucli urbà): ", es: "Empresa o ente que suministra el agua (el que tiene más abonados en el núcleo urbano): ", en: "Company or body supplying the water (the one with most customers in the town centre): " })}
              <strong>{town.operator}</strong>
              {town.operatorBefore
                ? L(locale, { ca: ` (el 2025, ${town.operatorBefore})`, es: ` (en 2025, ${town.operatorBefore})`, en: ` (in 2025, ${town.operatorBefore})` })
                : ""}
              .
            </li>
            <li>
              {L(locale, { ca: "Gestió del subministrament: ", es: "Gestión del suministro: ", en: "Supply management: " })}
              {managementText(town.supplyManagement, locale)}.
            </li>
            <li>
              {L(locale, { ca: "Gestió del clavegueram: ", es: "Gestión del alcantarillado: ", en: "Sewerage management: " })}
              {managementText(town.sewerManagement, locale)}.
            </li>
          </ul>
          <Quote text={ACA_QUOTE.management} href={ACA.management} locale={locale} />

          <h2 id="tarifa-social">{w.socialH2}</h2>
          <p>
            {town.socialTariff
              ? L(locale, {
                  ca: `Sí: segons l'ACA, ${n} té tarifes socials pròpies en el servei de l'aigua, a més de la del cànon. Es demanen a l'ajuntament o a ${town.operator}.`,
                  es: `Sí: según la ACA, ${n} tiene tarifas sociales propias en el servicio del agua, además de la del canon. Se piden al ayuntamiento o a ${town.operator}.`,
                  en: `Yes: according to the Agency, ${n} has its own social tariffs on the water service, on top of the water-tax one. Ask the council or ${town.operator}.`,
                })
              : L(locale, {
                  ca: `No consta: el conjunt de dades de l'ACA no hi indica cap tarifa social pròpia del servei ${caDe(n)}. Pregunta-ho a l'ajuntament o a ${town.operator}.`,
                  es: `No consta: el conjunto de datos de la ACA no indica ninguna tarifa social propia del servicio en ${n}. Pregúntalo al ayuntamiento o a ${town.operator}.`,
                  en: `Not stated: the Agency's dataset shows no social tariff of ${n}'s own. Ask the council or ${town.operator}.`,
                })}{" "}
            {L(locale, {
              ca: "La tarifa social del cànon val a tots els municipis i es demana trucant al 012 o amb el tràmit de l'ACA.",
              es: "La tarifa social del canon vale en todos los municipios y se pide llamando al 012 o con el trámite de la ACA.",
              en: "The water-tax social tariff applies in every town: call 012 or use the Agency's online procedure.",
            })}
          </p>
          <Quote text={ACA_QUOTE.socialCanon} href={ACA.socialCanon} locale={locale} />

          {near.length ? (
            <>
              <h2 id="a-prop">{w.nearH2}</h2>
              <Table
                cols={[w.cols.town, w.cols.total, w.cols.month]}
                rows={near.map((x) => [
                  <Link key={x.slug} href={wpTownPath(locale, x.slug)}>
                    {displayTown(x, locale)}
                  </Link>,
                  P(latest(x).total),
                  M(monthlyCost(latest(x).total)),
                ])}
              />
              <p>
                <Link href={wpHubPath(locale)}>{w.hub}</Link>
              </p>
            </>
          ) : null}

          <h2 id="any-2027">{w.y2027H2}</h2>
          <p>
            {L(locale, {
              ca: `Les tarifes del 2027 seran les vigents l'1 de gener de 2027. L'ACA afegeix cada any nou al conjunt de dades a la tardor (el 2026 hi va entrar el setembre del 2026): fins llavors, aquesta pàgina mostra el preu del 2026 ${caDe(n)} i ho diu.`,
              es: `Las tarifas de 2027 serán las vigentes el 1 de enero de 2027. La ACA añade cada año nuevo al conjunto de datos en otoño (2026 entró en septiembre de 2026): hasta entonces, esta página muestra el precio de 2026 en ${n} y lo dice.`,
              en: `The 2027 tariffs will be those in force on 1 January 2027. The Agency adds each new year to the dataset in the autumn (2026 went in in September 2026): until then this page shows ${n}'s 2026 price and says so.`,
            })}
          </p>

          <h2 id="preguntes">{w.faqH2}</h2>
          {faq.map((f) => (
            <section key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </section>
          ))}

          <TownHub hub={townHub(town.slug, locale, "water", today)} />

          <section className="mt-12" aria-labelledby="fonts">
            <h2 id="fonts" className="font-sans text-base font-semibold">
              {w.sourcesH2}
            </h2>
            <WpSources locale={locale} />
            <Quote text={ACA_QUOTE.dataset} href={SNAPSHOT.source.url} locale={locale} />
            <SourcesPolicyLink locale={locale} />
          </section>

          <ShareBar locale={locale} path={path} title={h1} contentType="water_price_town" variant="full" />
        </div>
      </div>
    </article>
  );
}

function capital(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
