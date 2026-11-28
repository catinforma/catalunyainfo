import Link from "next/link";
import type { ReactNode } from "react";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { FollowChannel } from "@/components/share/FollowChannel";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { Locale } from "@/lib/i18n/config";
import { butaneLink, reservoirLinks } from "@/lib/content/audit-links";
import {
  aboutParagraphs,
  electricityFallback,
  fuelFallback,
  holidayFallback,
  onDate,
  pageCopy,
  reservoirsFallback,
  rodaliesFallback,
  snowFallback,
  sourceLine,
  sources,
  strikesFallback,
  verifiedLine,
  warningsFallback,
  weekendFallback,
  type ItemKey,
} from "@/lib/programmatic/today/copy";
import {
  STRIKES_AS_OF,
  STRIKES_VERIFIED,
  holidayData,
  reservoirFallback,
  rodaliesLines,
  snowSeason,
  todayLastModified,
  todayLinks,
  todayStrikes,
} from "@/lib/programmatic/today/data";
import { todaySchemas, todayCrumbs } from "@/lib/programmatic/today/page";
import { todayTranslations } from "@/lib/programmatic/today/paths";
import { pvpcPath } from "@/lib/programmatic/pvpc/paths";
import { graph } from "@/lib/seo/jsonld";

import { ElectricityToday, FuelToday, HolidayToday, ReservoirsToday, RodaliesToday, SnowToday, StrikesToday, TodayDate, WarningsToday, WeekendToday } from "./TodayLive";
import { STRIKE_TOMORROW_ANCHOR, strikeTomorrowHref } from "@/lib/content/batch02/strike-tomorrow-link";

/**
 * "Avui a Catalunya" / "Hoy en Cataluña" / "Today in Catalonia".
 *
 * Static HTML: the structure, the links, the sources and dated fallbacks
 * from committed data, with no clock and no database. Each answer is an
 * island (TodayLive) that shows its fallback until the browser has worked
 * out today's date in Europe/Madrid, or read its CDN-cached endpoint.
 */

type LinkItem = { label: string; href: string; external?: boolean };

const LINK_WORDS: Record<Locale, Record<string, string>> = {
  ca: {
    holidayHub: "Festius per municipi",
    holidayToday: "És festiu avui a Catalunya? Avui, demà i a cada municipi",
    holidayLocal: "Festius locals de cada municipi",
    holidayBarcelona: "Festius a Barcelona: avui, demà i tot l'any",
    holidayCalendar: "Calendari laboral",
    strikesHub: "Vaga avui: què funciona",
    strikesGeneral: "Calendari de vagues a Espanya",
    rodaliesHub: "Rodalies en directe, línia per línia",
    rodaliesOfficial: "Estat oficial del servei",
    reservoirsHub: "Embassaments un per un",
    reservoirsGuide: "Embassaments avui: el total i el Ter-Llobregat",
    fuelHub: "Benzineres més barates per municipi i comarca",
    fuelSpain: "Preu de la gasolina avui a cada província d'Espanya",
    electricityToday: "Preu de la llum avui, hora a hora",
    electricityTomorrow: "Preu de la llum demà",
    weekendAgenda: "Què fer aquest cap de setmana",
    weekendHub: "Fires i mercats per zones",
    weekendBridge: "El pont de desembre",
    snowPage: "Neu avui al Pirineu",
    warningsPage: "Avisos ara: AEMET, Protecció Civil i trànsit",
    warningsAemet: "Avisos de l'AEMET per a Catalunya",
  },
  es: {
    holidayHub: "Festivos por municipio",
    holidayToday: "¿Es festivo hoy en Cataluña? Hoy, mañana y en cada municipio",
    holidayLocal: "Festivos locales de cada municipio",
    holidayBarcelona: "Festivos en Barcelona: hoy, mañana y todo el año",
    holidayCalendar: "Calendario laboral",
    strikesHub: "Huelga hoy: qué funciona",
    strikesGeneral: "Calendario de huelgas en España",
    rodaliesHub: "Rodalies en directo, línea por línea",
    rodaliesOfficial: "Estado oficial del servicio",
    reservoirsHub: "Embalses uno por uno",
    reservoirsGuide: "Embalses hoy: el total y el Ter-Llobregat",
    fuelHub: "Gasolineras más baratas por municipio y comarca",
    fuelSpain: "Precio de la gasolina hoy en cada provincia de España",
    electricityToday: "Precio de la luz hoy, hora a hora",
    electricityTomorrow: "Precio de la luz mañana",
    weekendAgenda: "Qué hacer este fin de semana",
    weekendHub: "Ferias y mercados por zonas",
    weekendBridge: "El puente de diciembre",
    snowPage: "Nieve hoy en el Pirineo",
    warningsPage: "Avisos hoy: AEMET, Protección Civil y tráfico",
    warningsAemet: "Avisos de la AEMET para Cataluña",
  },
  en: {
    holidayHub: "",
    holidayToday: "Is today a holiday in Catalonia? Today, tomorrow and in every town",
    holidayLocal: "Local holidays by town",
    holidayBarcelona: "Barcelona public holidays and local days",
    holidayCalendar: "Catalonia's public holidays",
    strikesHub: "Strike today: what runs",
    strikesGeneral: "Spain strikes calendar",
    rodaliesHub: "Rodalies trains live",
    rodaliesOfficial: "Official service status",
    reservoirsHub: "Each reservoir",
    reservoirsGuide: "Reservoir levels today: the total and Ter-Llobregat",
    fuelHub: "Cheapest petrol and diesel today, by province, city and chain",
    fuelSpain: "Fuel prices today in every province of Spain",
    electricityToday: "Electricity price today, hour by hour",
    electricityTomorrow: "Electricity price tomorrow",
    weekendAgenda: "Things to do this weekend",
    weekendHub: "",
    weekendBridge: "The December long weekend",
    snowPage: "Snow in the Pyrenees today",
    warningsPage: "Warnings now: AEMET, Civil Protection and roads",
    warningsAemet: "AEMET warnings for Catalonia",
  },
};

function itemLinks(locale: Locale): Record<ItemKey, LinkItem[]> {
  const l = todayLinks(locale);
  const w = LINK_WORDS[locale];
  const some = (items: (LinkItem | null)[]) => items.filter((item): item is LinkItem => item !== null);
  return {
    // 18 Nov 2026 (position-loss diagnosis, docs/SEO_EXPERIMENTS.md): from
    // 9 Nov this page and the "¿Es festivo hoy en Cataluña?" guide split the
    // query in Search Console (guide 7.5 -> 12.1, this page 9.4). The guide
    // is the primary page for it: its link comes first, in the query's words.
    holidays: some([
      { label: w.holidayToday!, href: l.holidays.today },
      l.holidays.hub ? { label: w.holidayHub!, href: l.holidays.hub } : null,
      // 24 Nov 2026: Barcelona's own page, the one that fell from 9.2 to 33.5 on "hoy es festivo" (docs/SEO_EXPERIMENTS.md).
      { label: w.holidayBarcelona!, href: l.holidays.barcelona },
      locale === "en" ? { label: w.holidayLocal!, href: l.holidays.local } : null,
      { label: w.holidayCalendar!, href: l.holidays.calendar },
    ]),
    strikes: [
      { label: w.strikesHub!, href: l.strikes.hub },
      // 28 Nov 2026 (audit action 3): the hub's "tomorrow" answer, in the searched words.
      { label: STRIKE_TOMORROW_ANCHOR[locale], href: strikeTomorrowHref(locale) },
      { label: w.strikesGeneral!, href: l.strikes.general },
    ],
    rodalies: [
      { label: w.rodaliesHub!, href: l.rodalies.hub },
      { label: w.rodaliesOfficial!, href: l.rodalies.official, external: true },
    ],
    reservoirs: [
      { label: w.reservoirsHub!, href: l.reservoirs.hub },
      { label: w.reservoirsGuide!, href: l.reservoirs.guide },
      ...reservoirLinks(locale).slice(0, 2),
    ],
    fuel: [
      { label: w.fuelHub!, href: l.fuel.hub },
      { label: w.fuelSpain!, href: l.fuel.spain },
    ],
    electricity: [
      { label: w.electricityToday!, href: pvpcPath(locale, "today") },
      { label: w.electricityTomorrow!, href: pvpcPath(locale, "tomorrow") },
      butaneLink(locale),
    ],
    weekend: some([
      { label: w.weekendAgenda!, href: l.weekend.agenda },
      l.weekend.hub ? { label: w.weekendHub!, href: l.weekend.hub } : null,
      { label: w.weekendBridge!, href: l.weekend.bridge },
    ]),
    snow: [{ label: w.snowPage!, href: l.snow.page }],
    warnings: [
      { label: w.warningsPage!, href: l.warnings.page },
      { label: w.warningsAemet!, href: l.warnings.aemet, external: true },
    ],
  };
}

function Item({ id, title, links, source, children, extra }: { id: string; title: string; links: LinkItem[]; source: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <section className="ci-brief-item" aria-labelledby={`h-${id}`}>
      <h2 id={`h-${id}`}>{title}</h2>
      {children}
      {extra}
      <ul className="ci-brief-links">
        {links.map((link) => (
          <li key={link.href}>
            {link.external ? (
              <a href={link.href} rel="noopener" target="_blank">
                {link.label}
              </a>
            ) : (
              <Link href={link.href}>{link.label}</Link>
            )}
          </li>
        ))}
      </ul>
      <p className="ci-brief-source">{source}</p>
    </section>
  );
}

function Fallback({ text }: { text: string }) {
  return <p className="ci-brief-line ci-brief-fallback">{text}</p>;
}

/** Section ids, stable across languages so a link to #rodalies works in each. */
const IDS: Record<ItemKey, string> = {
  holidays: "festius",
  strikes: "vagues",
  warnings: "avisos",
  rodalies: "rodalies",
  reservoirs: "embassaments",
  fuel: "carburant",
  electricity: "llum",
  weekend: "cap-de-setmana",
  snow: "neu",
};

export function TodayPage({ locale }: { locale: Locale }) {
  const copy = pageCopy(locale);
  const crumbs = todayCrumbs(locale);
  const links = itemLinks(locale);
  const holidays = holidayData(locale);
  const lines = rodaliesLines(locale);
  const zones = todayLinks(locale).weekend.zones;
  const asOf = onDate(STRIKES_VERIFIED, locale);

  return (
    <>
      <SiteHeader locale={locale} translations={todayTranslations()} activeSection={null} />
      <main id="main">
        <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
          <div className="ci-shell py-5 md:py-8 lg:py-12">
            <Breadcrumbs items={crumbs} locale={locale} />
            <p className="ci-label mb-3 max-md:hidden">{copy.kicker}</p>
            <h1 className="ci-measure">{copy.h1}</h1>
            <TodayDate locale={locale}>
              <p className="ci-brief-date">{copy.dateFallback}</p>
            </TodayDate>
            <p className="ci-measure mt-4 text-lg text-[var(--color-ink-soft)]">{copy.lead}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--color-muted)]">
              <span className="ci-verified">
                <span className="ci-verified-dot" aria-hidden="true" />
                <time dateTime={todayLastModified()}>{verifiedLine(locale)}</time>
              </span>
            </div>
            <ShareBar locale={locale} path={crumbPath(crumbs)} title={copy.h1} contentType="today" />
          </div>
        </header>

        <div className="ci-shell py-8 md:py-10">
          <div className="ci-brief">
            <Item id={IDS.holidays} title={copy.headings.holidays} links={links.holidays} source={sourceLine("holidays", locale)}>
              <HolidayToday locale={locale} data={holidays}>
                <Fallback text={holidayFallback(locale)} />
              </HolidayToday>
            </Item>

            <Item id={IDS.strikes} title={copy.headings.strikes} links={links.strikes} source={sourceLine("strikes", locale)}>
              <StrikesToday locale={locale} strikes={todayStrikes(locale)} asOf={STRIKES_AS_OF} asOfText={asOf}>
                <Fallback text={strikesFallback(locale)} />
              </StrikesToday>
            </Item>

            <Item id={IDS.warnings} title={copy.headings.warnings} links={links.warnings} source={sourceLine("warnings", locale)}>
              <WarningsToday locale={locale}>
                <Fallback text={warningsFallback(locale)} />
              </WarningsToday>
            </Item>

            <Item id={IDS.rodalies} title={copy.headings.rodalies} links={links.rodalies} source={sourceLine("rodalies", locale)}>
              <RodaliesToday locale={locale} lineNames={lines.names} lineHrefs={lines.hrefs}>
                <Fallback text={rodaliesFallback(locale)} />
              </RodaliesToday>
            </Item>

            <Item id={IDS.reservoirs} title={copy.headings.reservoirs} links={links.reservoirs} source={sourceLine("reservoirs", locale)}>
              <ReservoirsToday locale={locale} own={reservoirFallback().readings}>
                <Fallback text={reservoirsFallback(locale)} />
              </ReservoirsToday>
            </Item>

            <Item id={IDS.fuel} title={copy.headings.fuel} links={links.fuel} source={sourceLine("fuel", locale)}>
              <FuelToday locale={locale}>
                <Fallback text={fuelFallback(locale)} />
              </FuelToday>
            </Item>

            <Item id={IDS.electricity} title={copy.headings.electricity} links={links.electricity} source={sourceLine("electricity", locale)}>
              <ElectricityToday locale={locale}>
                <Fallback text={electricityFallback(locale)} />
              </ElectricityToday>
            </Item>

            <Item
              id={IDS.weekend}
              title={copy.headings.weekend}
              links={links.weekend}
              source={sourceLine("weekend", locale)}
              extra={
                zones.length > 0 ? (
                  <p className="ci-brief-zones">
                    {zones.map((zone, index) => (
                      <span key={zone.href}>
                        {index > 0 ? " · " : null}
                        <Link href={zone.href}>{zone.label}</Link>
                      </span>
                    ))}
                  </p>
                ) : null
              }
            >
              <WeekendToday locale={locale} data={{ regional: holidays.regional, datePages: holidays.datePages }}>
                <Fallback text={weekendFallback(locale)} />
              </WeekendToday>
            </Item>

            <Item id={IDS.snow} title={copy.headings.snow} links={links.snow} source={sourceLine("snow", locale)}>
              <SnowToday locale={locale} season={snowSeason()}>
                <Fallback text={snowFallback(locale)} />
              </SnowToday>
            </Item>
          </div>

          <FollowChannel locale={locale} variant="daily" />

          <div className="ci-prose mt-12">
            <h2 id="com-funciona">{copy.aboutTitle}</h2>
            {aboutParagraphs(locale).map((text) => (
              <p key={text}>{text}</p>
            ))}

            <section className="mt-12">
              <h2 className="font-sans text-base font-semibold">{copy.sourcesTitle}</h2>
              <p className="mt-1 text-xs text-[var(--color-muted)]">{copy.sourcesNote}</p>
              <ol className="ci-sources mt-3">
                {sources(locale).map((source) => (
                  <li key={source.url}>
                    <span>
                      <a href={source.url} rel="noopener nofollow" target="_blank">
                        {source.name}
                      </a>
                      <span className="text-[var(--color-muted)]"> — {source.publisher}</span>
                      <span className="ml-1 text-xs text-[var(--color-faint)]">({source.note})</span>
                    </span>
                  </li>
                ))}
              </ol>
              <SourcesPolicyLink locale={locale} />
            </section>
          </div>
          <ShareBar locale={locale} path={crumbPath(crumbs)} title={copy.h1} contentType="today" variant="full" />
        </div>
      </main>
      <JsonLd json={graph(todaySchemas(locale))} />
      <SiteFooter locale={locale} />
    </>
  );
}
