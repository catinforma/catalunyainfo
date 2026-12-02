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
import { calcPath } from "@/lib/programmatic/calculators/paths";
import { caEl, caDel } from "@/lib/programmatic/holidays/format";
import { caDe } from "@/lib/programmatic/holidays/names";
import { QUOTE_LANG_NAME, ordinanceCheck, CHECKS_READ_ON, HACIENDA_URBAN_QUOTE } from "@/lib/programmatic/local-taxes/checks";
import { IVTM_ROWS, comarcaText, dayText, displayTown, money, rateText, townH1, townLead, townName, twoDec, words, yearNote } from "@/lib/programmatic/local-taxes/copy";
import {
  EXAMPLE_BASE,
  IAE_COEF,
  ICIO_MAX,
  IVTM_MINIMUM,
  LT_AS_OF,
  SNAPSHOT,
  coefficientOf,
  ibiQuota,
  ivtmAtMaximum,
  neighbours,
  overriddenFields,
  urbanRank,
} from "@/lib/programmatic/local-taxes/data";
import { LAW_QUOTE, TRLRHL, calcTowns, ltFaq, ltSourceMethod } from "@/lib/programmatic/local-taxes/page";
import { ltHubPath, ltTownPath } from "@/lib/programmatic/local-taxes/paths";
import type { LtLocale, TownTaxes } from "@/lib/programmatic/local-taxes/types";

import { IbiCalculator } from "./IbiCalculator";

export const HUB_CRUMB: Record<LtLocale, string> = { ca: "Impostos municipals", es: "Impuestos municipales", en: "Local taxes" };

export function hubCrumbs(locale: LtLocale): Crumb[] {
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: HUB_CRUMB[locale], href: ltHubPath(locale) },
  ];
}

export function townCrumbs(t: TownTaxes, locale: LtLocale): Crumb[] {
  return [...hubCrumbs(locale), { label: displayTown(t, locale), href: ltTownPath(locale, t.slug) }];
}

const L = <T,>(locale: LtLocale, v: Record<LtLocale, T>): T => v[locale];

export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener nofollow" target="_blank">
      {children}
    </a>
  );
}

export function Quote({ text, href, label, lang }: { text: string; href: string; label: string; lang: "ca" | "es" }) {
  return (
    <blockquote lang={lang}>
      <p>«{text}»</p>
      <footer className="text-sm">
        <Ext href={href}>{label}</Ext>
      </footer>
    </blockquote>
  );
}

/** The sources list shared by the hub and the town pages. */
export function LtSources({ locale }: { locale: LtLocale }) {
  const s = SNAPSHOT.source;
  const read = dayText(SNAPSHOT.readOn, locale);
  return (
    <ol className="ci-sources mt-3">
      <li>
        <Ext href={s.portal}>{s.name}</Ext>
        <span className="text-[var(--color-muted)]">
          {" "}
          — {s.publisher}. {L(locale, { ca: "Origen de les dades: Ministerio de Hacienda. Fitxer de l'exercici", es: "Origen de los datos: Ministerio de Hacienda. Fichero del ejercicio", en: "Data source: Ministerio de Hacienda. File for" })} {SNAPSHOT.year}, {L(locale, { ca: "llegit el", es: "leído el", en: "read on" })} {read} (
          <Ext href={s.datosGob}>datos.gob.es</Ext>)
        </span>
      </li>
      <li>
        <Ext href={TRLRHL.url}>{TRLRHL.name}</Ext>
        <span className="text-[var(--color-muted)]"> — BOE {dayText(TRLRHL.published, locale)}, {TRLRHL.ref}</span>
      </li>
    </ol>
  );
}

function Table({ cols, rows, caption }: { cols: string[]; rows: (string | ReactNode)[][]; caption?: string }) {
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

/** One town: the answer, the calculator, IBI rates and comparison, IVTM tables, ICIO/IAE, plusvalía, 2027, the ordinance check, neighbours, FAQ, method. */
export function LtTownPage({ town, locale, today }: { town: TownTaxes; locale: LtLocale; today: string }) {
  const w = words(locale);
  const n = townName(town, locale);
  const h1 = townH1(town, locale);
  const path = ltTownPath(locale, town.slug);
  const crumbs = townCrumbs(town, locale);
  const R = (r: number) => rateText(r, locale);
  const M = (x: number) => money(x, locale);
  const quota = ibiQuota(EXAMPLE_BASE, town.ibi.urban)!;
  const car = town.ivtm.cars[1];
  const carCoef = coefficientOf(car, IVTM_MINIMUM.cars[1]);
  const rank = urbanRank(town.slug);
  const comarca = SNAPSHOT.comarques[town.comarca];
  const province = SNAPSHOT.provinces[town.province]!;
  const cat = SNAPSHOT.catalonia;
  const check = ordinanceCheck(town.slug);
  const overrides = overriddenFields(town.slug);
  const near = neighbours(town);
  const atMax = ivtmAtMaximum(town);
  const faq = ltFaq(locale, town);
  const ivtmRows = (quotas: readonly number[], mins: readonly number[], labels: string[]) => quotas.map((q, i) => [labels[i]!, M(q), M(mins[i]!), twoDec(coefficientOf(q, mins[i]!), locale)]);
  const ivtmCols = [w.cols.vehicle, w.cols.quota, w.cols.min, w.cols.coef];
  const rows = IVTM_ROWS[locale];
  const higher = cat.urban < town.ibi.urban;

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={crumbs} locale={locale} />
          <h1 className="ci-measure">{h1}</h1>
          <p className="ci-measure ci-lead mt-3 text-lg">
            <strong>{townLead(town, locale, { urban: town.ibi.urban, quota, car, carCoef })}</strong>
          </p>
          <dl className="ci-facts ci-measure mt-5">
            <div className="contents">
              <dt>{w.facts.urban}</dt>
              <dd>{R(town.ibi.urban)}</dd>
            </div>
            <div className="contents">
              <dt>{w.facts.rustic}</dt>
              <dd>{R(town.ibi.rustic)}</dd>
            </div>
            {town.ibi.revisionYear ? (
              <div className="contents">
                <dt>{w.facts.revision}</dt>
                <dd>{town.ibi.revisionYear}</dd>
              </div>
            ) : null}
            <div className="contents">
              <dt>{w.facts.car}</dt>
              <dd>{M(car)}</dd>
            </div>
            {town.icio !== null ? (
              <div className="contents">
                <dt>{w.facts.icio}</dt>
                <dd>{R(town.icio)}</dd>
              </div>
            ) : null}
          </dl>
          <p className="ci-measure mt-3 text-sm text-[var(--color-muted)]">{yearNote(locale, SNAPSHOT.readOn)}</p>
          <PageByline locale={locale} path={path} name={h1} reviewedOn={LT_AS_OF} />
          <ShareBar locale={locale} path={path} title={h1} contentType="local_taxes_town" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <IbiCalculator locale={locale} towns={calcTowns(locale)} initialSlug={town.slug} cataloniaMean={cat.urban} />
          <SourceMethod spec={ltSourceMethod()} locale={locale} />

          <h2 id="ibi">{w.ibiH2}</h2>
          <Table
            cols={[w.cols.what, w.cols.rate]}
            rows={[[w.rowUrban, R(town.ibi.urban)], [w.rowRustic, R(town.ibi.rustic)], ...(town.ibi.bice !== null ? [[w.rowBice, R(town.ibi.bice)]] : [])]}
          />
          <p>
            {L(locale, {
              ca: `És ${caEl(caOrdinal(rank.rank))} tipus urbà més alt dels ${rank.of} municipis més poblats de Catalunya. La llei el deixa entre el 0,4 % i l'1,10 %, amb uns punts més per a capitals de província, municipis amb transport públic o que presten més serveis dels obligatoris (art. 72). Els locals, oficines i naus amb més valor cadastral poden tenir un tipus més alt si l'ordenança ho fixa; el que imprimim és el de l'ús residencial.`,
              es: `Es el ${rank.rank}.º tipo urbano más alto de los ${rank.of} municipios más poblados de Cataluña. La ley lo deja entre el 0,4 % y el 1,10 %, con unos puntos más para capitales de provincia, municipios con transporte público o que prestan más servicios de los obligatorios (art. 72). Los locales, oficinas y naves de más valor catastral pueden tener un tipo más alto si la ordenanza lo fija; el que imprimimos es el del uso residencial.`,
              en: `It ranks ${rank.rank} of ${rank.of} for the highest urban rate among Catalonia's largest towns. The law sets it between 0.4% and 1.10%, with a few extra points for provincial capitals, towns with public transport or that provide more services than required (art. 72). The costliest shops, offices and industrial buildings may pay a higher rate if the ordinance sets one; we print the residential rate.`,
            })}
          </p>
          <Quote text={LAW_QUOTE.limits} href={TRLRHL.url} label={L(locale, { ca: "Llei d'hisendes locals, art. 72.1 (BOE)", es: "Ley de Haciendas Locales, art. 72.1 (BOE)", en: "Local Finance Act, art. 72.1 (BOE)" })} lang="es" />
          {town.ibi.revisionYear ? (
            <p>
              {L(locale, {
                ca: `Última revisió cadastral general ${caDeTown(n)}: ${town.ibi.revisionYear} (Hisenda). La base de l'IBI és el valor cadastral; després d'una revisió que l'apuja, la llei hi aplica una reducció durant nou anys, i per això al rebut hi surt la base liquidable.`,
                es: `Última revisión catastral general de ${n}: ${town.ibi.revisionYear} (Hacienda). La base del IBI es el valor catastral; tras una revisión que lo sube, la ley aplica una reducción durante nueve años, y por eso en el recibo aparece la base liquidable.`,
                en: `${n}'s last general cadastral revaluation: ${town.ibi.revisionYear} (Ministry of Finance). The IBI base is the cadastral value; after a revaluation that raises it, the law applies a reduction for nine years, which is why the bill shows a taxable base (base liquidable).`,
              })}
            </p>
          ) : null}

          <h2 id="comparacio">{w.compareH2}</h2>
          <Table
            cols={[w.cols.place, w.cols.urban, w.cols.car]}
            rows={[
              [displayTown(town, locale), R(town.ibi.urban), M(car)],
              ...(comarca ? [[`${capital(comarcaText(town.comarca, locale))} (${w.meanOf(comarca.count)})`, R(comarca.urban), M(comarca.car8to12)]] : []),
              [`${w.province(province.name)} (${w.meanOf(province.count)})`, R(province.urban), M(province.car8to12)],
              [`${w.catalonia} (${w.meanOf(cat.count)})`, R(cat.urban), M(cat.car8to12)],
            ]}
          />
          <p className="text-sm text-[var(--color-muted)]">
            {L(locale, {
              ca: `Les mitjanes són dels tipus de cada municipi del fitxer d'Hisenda, no del que es paga: el rebut depèn del valor cadastral de cada immoble. ${higher ? `El tipus ${caDeTown(n)} és més alt que la mitjana catalana` : `El tipus ${caDeTown(n)} és més baix que la mitjana catalana`}, però els valors cadastrals de cada municipi no són comparables entre si.`,
              es: `Las medias son de los tipos de cada municipio del fichero de Hacienda, no de lo que se paga: el recibo depende del valor catastral de cada inmueble. ${higher ? `El tipo de ${n} es más alto que la media catalana` : `El tipo de ${n} es más bajo que la media catalana`}, pero los valores catastrales de cada municipio no son comparables entre sí.`,
              en: `The means are of each town's rate in the Ministry's file, not of what people pay: a bill depends on each property's cadastral value. ${higher ? `${n}'s rate is above the Catalan mean` : `${n}'s rate is below the Catalan mean`}, but cadastral values are not comparable from one town to another.`,
            })}
          </p>
          <AdSlot kind="top" locale={locale} path={path} />

          <h2 id="impost-circulacio">{w.ivtmH2}</h2>
          <p>
            {atMax
              ? L(locale, {
                  ca: `${capital(n)} aplica a tots els vehicles el coeficient 2, el màxim de la llei: cada quota és el doble de la mínima de l'article 95.1.`,
                  es: `${n} aplica a todos los vehículos el coeficiente 2, el máximo de la ley: cada cuota es el doble de la mínima del artículo 95.1.`,
                  en: `${n} applies coefficient 2 to every vehicle, the legal maximum: each fee is twice the article 95.1 minimum.`,
                })
              : L(locale, {
                  ca: `La llei fixa una quota mínima per a cada tram (art. 95.1) i deixa que l'ajuntament la multipliqui per un coeficient de fins a 2. La columna de la dreta diu quantes vegades la mínima cobra ${n}.`,
                  es: `La ley fija una cuota mínima para cada tramo (art. 95.1) y deja que el ayuntamiento la multiplique por un coeficiente de hasta 2. La columna de la derecha dice cuántas veces la mínima cobra ${n}.`,
                  en: `The law sets a minimum fee per band (art. 95.1) and lets the council multiply it by a coefficient of up to 2. The right-hand column shows how many times the minimum ${n} charges.`,
                })}{" "}
            {L(locale, {
              ca: "Paga qui sigui titular del vehicle l'1 de gener; la potència fiscal (CVF) és a la fitxa tècnica.",
              es: "Paga quien sea titular del vehículo el 1 de enero; la potencia fiscal (CVF) está en la ficha técnica.",
              en: "The keeper on 1 January pays; the fiscal horsepower (CVF) is on the vehicle's technical card.",
            })}
          </p>
          <h3 id="cotxes">{w.carsH3}</h3>
          <Table cols={ivtmCols} rows={ivtmRows(town.ivtm.cars, IVTM_MINIMUM.cars, rows.cars)} />
          <h3 id="motos">{w.motosH3}</h3>
          <Table cols={ivtmCols} rows={[[rows.mopeds, M(town.ivtm.mopeds), M(IVTM_MINIMUM.mopeds), twoDec(coefficientOf(town.ivtm.mopeds, IVTM_MINIMUM.mopeds), locale)], ...ivtmRows(town.ivtm.motorcycles, IVTM_MINIMUM.motorcycles, rows.motorcycles)]} />
          <h3 id="altres-vehicles">{w.othersH3}</h3>
          <Table
            cols={ivtmCols}
            rows={[
              ...ivtmRows(town.ivtm.trucks, IVTM_MINIMUM.trucks, rows.trucks.map((r) => `${L(locale, { ca: "Camions i furgonetes", es: "Camiones y furgonetas", en: "Lorries and vans" })}: ${r}`)),
              ...ivtmRows(town.ivtm.buses, IVTM_MINIMUM.buses, rows.buses.map((r) => `${L(locale, { ca: "Autobusos", es: "Autobuses", en: "Buses" })}: ${r}`)),
              ...ivtmRows(town.ivtm.tractors, IVTM_MINIMUM.tractors, rows.tractors.map((r) => `${L(locale, { ca: "Tractors", es: "Tractores", en: "Tractors" })}: ${r}`)),
              ...ivtmRows(town.ivtm.trailers, IVTM_MINIMUM.trailers, rows.trailers.map((r) => `${L(locale, { ca: "Remolcs", es: "Remolques", en: "Trailers" })}: ${r}`)),
            ]}
          />
          <Quote text={LAW_QUOTE.ivtmCoef} href={TRLRHL.url} label={L(locale, { ca: "Llei d'hisendes locals, art. 95.4 (BOE)", es: "Ley de Haciendas Locales, art. 95.4 (BOE)", en: "Local Finance Act, art. 95.4 (BOE)" })} lang="es" />
          <p>
            {L(locale, {
              ca: "Les quotes són sense bonificacions (cotxes elèctrics o híbrids, vehicles històrics), que fixa cada ordenança. Per a la revisió del cotxe:",
              es: "Las cuotas son sin bonificaciones (coches eléctricos o híbridos, vehículos históricos), que fija cada ordenanza. Para la revisión del coche:",
              en: "Fees are before rebates (electric or hybrid cars, historic vehicles), which each ordinance sets. For the car's inspection:",
            })}{" "}
            <Link href={calcPath("itv", locale)}>{L(locale, { ca: "quan et toca l'ITV i quant costa", es: "cuándo te toca la ITV y cuánto cuesta", en: "when your ITV is due and what it costs" })}</Link>.
          </p>

          <h2 id="icio-iae">{w.worksH2}</h2>
          <ul>
            {town.icio !== null ? (
              <li>
                {L(locale, {
                  ca: `ICIO, impost sobre construccions, instal·lacions i obres: tipus màxim aprovat ${caDel(R(town.icio))} del pressupost d'execució material (la llei en permet fins al ${R(ICIO_MAX)}, art. 102.3).`,
                  es: `ICIO, impuesto sobre construcciones, instalaciones y obras: tipo máximo aprobado del ${R(town.icio)} del presupuesto de ejecución material (la ley permite hasta el ${R(ICIO_MAX)}, art. 102.3).`,
                  en: `ICIO, the tax on building works: highest approved rate ${R(town.icio)} of the cost of the works (the law allows up to ${R(ICIO_MAX)}, art. 102.3).`,
                })}
              </li>
            ) : null}
            {town.iae.max !== null && town.iae.min !== null ? (
              <li>
                {L(locale, {
                  ca: `IAE, impost sobre activitats econòmiques: coeficient de situació entre ${twoDec(town.iae.min, locale)} i ${twoDec(town.iae.max, locale)} segons la categoria del carrer (la llei el deixa entre ${twoDec(IAE_COEF.min, locale)} i ${twoDec(IAE_COEF.max, locale)}, art. 87).`,
                  es: `IAE, impuesto sobre actividades económicas: coeficiente de situación entre ${twoDec(town.iae.min, locale)} y ${twoDec(town.iae.max, locale)} según la categoría de la calle (la ley lo deja entre ${twoDec(IAE_COEF.min, locale)} y ${twoDec(IAE_COEF.max, locale)}, art. 87).`,
                  en: `IAE, the business activity tax: location coefficient between ${twoDec(town.iae.min, locale)} and ${twoDec(town.iae.max, locale)} by street category (the law allows ${twoDec(IAE_COEF.min, locale)} to ${twoDec(IAE_COEF.max, locale)}, art. 87).`,
                })}
              </li>
            ) : null}
          </ul>

          <h2 id="plusvalua">{w.plusH2}</h2>
          <p>
            {L(locale, {
              ca: `El fitxer d'Hisenda del 2026 no porta el tipus de la plusvàlua de cap municipi. La calcules amb el tipus i els coeficients de l'ordenança ${caDeTown(n)}:`,
              es: `El fichero de Hacienda de 2026 no trae el tipo de la plusvalía de ningún municipio. La calculas con el tipo y los coeficientes de la ordenanza de ${n}:`,
              en: `The Ministry's 2026 file gives no town's plusvalía rate. Work it out with the rate and coefficients of ${n}'s ordinance:`,
            })}{" "}
            <Link href={calcPath("plusvalia", locale)}>{L(locale, { ca: "calculadora de la plusvàlua municipal", es: "calculadora de la plusvalía municipal", en: "plusvalía tax calculator" })}</Link>.
          </p>

          <h2 id="any-2027">{w.y2027H2}</h2>
          <p>
            {L(locale, {
              ca: `Tot el que hi ha en aquesta pàgina és del 2026. Els tipus i les quotes del 2027 surten de les ordenances fiscals que l'ajuntament aprova a la tardor i publica al butlletí oficial de la província a final de desembre; Hisenda les recull en el fitxer del 2027 a final d'any. A partir de l'1 de gener de 2027 tornarem a llegir l'ordenança ${caDeTown(n)} i ho direm aquí amb la data.`,
              es: `Todo lo que hay en esta página es de 2026. Los tipos y las cuotas de 2027 salen de las ordenanzas fiscales que el ayuntamiento aprueba en otoño y publica en el boletín oficial de la provincia a final de diciembre; Hacienda las recoge en el fichero de 2027 a final de año. A partir del 1 de enero de 2027 volveremos a leer la ordenanza de ${n} y lo diremos aquí con la fecha.`,
              en: `Everything on this page is for 2026. The 2027 rates and fees come from the tax ordinances the council approves in the autumn and publishes in the provincial gazette in late December; the Ministry collects them in its 2027 file at the end of the year. From 1 January 2027 we will re-read ${n}'s ordinance and say so here, with the date.`,
            })}
          </p>

          {check ? (
            <>
              <h2 id="ordenanca">{w.checkH2}</h2>
              <p>
                {L(locale, {
                  ca: `${capital(caEl(dayText(CHECKS_READ_ON, locale)))} vam comparar ${check.scope === "ibi+ivtm" ? "els tipus de l'IBI i les quotes de l'impost de circulació" : "els tipus de l'IBI"} del fitxer d'Hisenda amb l'ordenança fiscal de l'ajuntament.`,
                  es: `El ${dayText(CHECKS_READ_ON, locale)} comparamos ${check.scope === "ibi+ivtm" ? "los tipos del IBI y las cuotas del impuesto de circulación" : "los tipos del IBI"} del fichero de Hacienda con la ordenanza fiscal del ayuntamiento.`,
                  en: `On ${dayText(CHECKS_READ_ON, locale)} we compared ${check.scope === "ibi+ivtm" ? "the IBI rates and the road tax fees" : "the IBI rates"} in the Ministry's file with the council's tax ordinance.`,
                })}{" "}
                {overrides.length
                  ? overrides
                      .map((o) =>
                        L(locale, {
                          ca: `${o.field === "urban" ? "Tipus urbà" : o.field === "rustic" ? "Tipus rústic" : "Tipus dels béns especials"}: Hisenda diu ${R(o.file)} i l'ordenança, ${R(o.ordinance)}; imprimim el de l'ordenança.`,
                          es: `${o.field === "urban" ? "Tipo urbano" : o.field === "rustic" ? "Tipo rústico" : "Tipo de los bienes especiales"}: Hacienda dice ${R(o.file)} y la ordenanza, ${R(o.ordinance)}; imprimimos el de la ordenanza.`,
                          en: `${o.field === "urban" ? "Urban rate" : o.field === "rustic" ? "Rural rate" : "Special-property rate"}: the Ministry says ${R(o.file)} and the ordinance ${R(o.ordinance)}; we print the ordinance's.`,
                        }),
                      )
                      .join(" ")
                  : L(locale, { ca: "Coincideixen.", es: "Coinciden.", en: "They match." })}
              </p>
              <Quote text={check.quote} href={check.url} label={`${check.document}${check.ref ? `, ${check.ref}` : ""}${QUOTE_LANG_NAME[locale][check.quoteLang]}`} lang={check.quoteLang} />
              {check.also ? <Quote text={check.also.quote} href={check.also.url} label={`${check.also.document}${QUOTE_LANG_NAME[locale][check.also.quoteLang]}`} lang={check.also.quoteLang} /> : null}
              {check.ivtmDocument ? (
                <p className="text-sm">
                  <Ext href={check.ivtmDocument.url}>{check.ivtmDocument.document}</Ext>
                </p>
              ) : null}
            </>
          ) : null}

          {near.length ? (
            <>
              <h2 id="a-prop">{w.nearH2}</h2>
              <Table
                cols={[w.cols.town, w.cols.urban, w.cols.car]}
                rows={near.map((x) => [<Link key={x.slug} href={ltTownPath(locale, x.slug)}>{displayTown(x, locale)}</Link>, R(x.ibi.urban), M(x.ivtm.cars[1])])}
              />
              <p>
                <Link href={ltHubPath(locale)}>{w.hub}</Link>
              </p>
            </>
          ) : null}

          <h2 id="preguntes">{w.faqH2}</h2>
          {faq.map((f) => (
            <section key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </section>
          ))}

          <TownHub hub={townHub(town.slug, locale, "taxes", today)} />

          <section className="mt-12" aria-labelledby="fonts">
            <h2 id="fonts" className="font-sans text-base font-semibold">
              {w.sourcesH2}
            </h2>
            <LtSources locale={locale} />
            <Quote text={HACIENDA_URBAN_QUOTE} href={SNAPSHOT.source.portal} label={L(locale, { ca: "Ministerio de Hacienda, consulta d'informació impositiva municipal (en castellà)", es: "Ministerio de Hacienda, consulta de información impositiva municipal", en: "Ministerio de Hacienda, municipal tax information (in Spanish)" })} lang="es" />
            <SourcesPolicyLink locale={locale} />
          </section>

          <ShareBar locale={locale} path={path} title={h1} contentType="local_taxes_town" variant="full" />
        </div>
      </div>
    </article>
  );
}

const caDeTown = caDe;

/** "1r", "2n", "3r", "4t", "5è"… */
function caOrdinal(n: number): string {
  return n === 1 || n === 3 ? `${n}r` : n === 2 ? `${n}n` : n === 4 ? `${n}t` : `${n}è`;
}

function capital(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
