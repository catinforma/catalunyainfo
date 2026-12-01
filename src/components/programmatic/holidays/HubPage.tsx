import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { PageByline } from "@/components/PageByline";
import { PlacePhoto } from "@/components/PlacePhoto";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { PreferredSource } from "@/components/share/PreferredSource";
import { renderInline } from "@/lib/content/inline";
import { purisimaLine } from "@/lib/content/batch02/purisima-link";
import { hubPhoto } from "@/lib/content/place-photos";
import { getMessages } from "@/lib/i18n";
import { HUB_VISIBLE, displayName, hubCopy, workCalendarLine } from "@/lib/programmatic/holidays/copy";
import { SNAPSHOT, byComarca, unlistedTownBySlug } from "@/lib/programmatic/holidays/data";
import { slugify } from "@/lib/programmatic/holidays/slug";
import { dayMonth } from "@/lib/programmatic/holidays/format";
import { esName, joinList } from "@/lib/programmatic/holidays/names";
import { GUIDES } from "@/lib/programmatic/holidays/links";
import { comarcaAnchor, comarcaPath, holidayDataDate, hubPath, municipalityPath, type MuniLocale } from "@/lib/programmatic/holidays/paths";
import { REPORT_COPY, reportPath } from "@/lib/programmatic/holidays/report-copy";
import { spainHubPath } from "@/lib/programmatic/spain-2027/paths";

import { DateQuestions, GuideLinks, HubFaq, Sources } from "./parts";

export function hubCrumbs(locale: MuniLocale): Crumb[] {
  const t = hubCopy(locale);
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: t.breadcrumb, href: hubPath(locale) },
  ];
}

/**
 * The index of the family: every municipality page, grouped by comarca.
 * Since tranche 3 a comarca can hold 68 towns (Alt Empordà), so each section
 * shows its largest towns with their two days and folds the rest into a list
 * of names; the comarca page has all of them with their days in a table.
 */
export function HubPage({ locale }: { locale: MuniLocale }) {
  const t = hubCopy(locale);
  const groups = byComarca();
  const show = (name: string) => (locale === "es" ? esName(name) : name);

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={hubCrumbs(locale)} locale={locale} />
          <h1 className="ci-measure">{t.h1}</h1>
          <p className="ci-measure mt-4 text-lg text-[var(--color-ink-soft)]">{t.lead}</p>
          <PageByline locale={locale} path={crumbPath(hubCrumbs(locale))} name={t.h1} reviewedOn={holidayDataDate()} photo={hubPhoto("holidays", locale) !== null} />
          <ShareBar locale={locale} path={crumbPath(hubCrumbs(locale))} title={t.h1} contentType="holidays_hub" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <p>
            {t.population} {t.next}
            {t.bridges.before}
            <Link href={GUIDES.bridges2027[locale]}>{t.bridges.label}</Link>
            {t.bridges.after}
          </p>
          <p>{renderInline(workCalendarLine(locale))}</p>
          {/* 28 Nov 2026 (audit actions 4-5): the December bridge in the searched words; remove by 10 Dec (lib/content/batch02/purisima-link.ts). */}
          <p>{renderInline(purisimaLine(locale))}</p>
          {/* The data report (lib/programmatic/holidays/report.ts), 18 Nov 2026. */}
          <p>
            <Link href={reportPath(locale)}>{REPORT_COPY[locale].hubLink}</Link>
          </p>
          <p>{renderInline(t.easter)}</p>
          {locale === "es" ? (
            <p>
              ¿Fuera de Cataluña? <Link href={spainHubPath()}>Calendario laboral 2027 en España: festivos por comunidad autónoma</Link>, con los
              puentes de cada una.
            </p>
          ) : null}
          {/* Google's "Add to favorites" line after the answer (plan 14.1, share/PreferredSource.tsx); no ad box on this page. */}
          <PreferredSource locale={locale} />
        </div>

        {/* The dated questions first: with every town below, they would sit a long scroll away. */}
        <section className="mt-10" aria-labelledby="ci-hol-dates">
          <h2 id="ci-hol-dates">{t.datesTitle}</h2>
          <DateQuestions locale={locale} />
        </section>

        {/* 27 Nov 2026: the questions people search with, answered from the data the page prints (lib/programmatic/holidays/hub-faq.ts). */}
        <HubFaq locale={locale} />

        {/* A licensed photograph of a festa major (lib/content/place-photos.ts), after the dated questions; lazy-loaded. */}
        <div className="ci-prose">
          <PlacePhoto photo={hubPhoto("holidays", locale)} locale={locale} />
        </div>

        {/* A jump list to each comarca's section. */}
        <p className="mt-10 text-sm">
          <span className="font-semibold">{t.jump}</span>{" "}
          {groups.map((group, index) => (
            <span key={group.comarca}>
              {index > 0 ? " · " : ""}
              <a href={`#${comarcaAnchor(group.comarca)}`}>{group.comarca}</a>
            </span>
          ))}
        </p>

        <nav className="mt-8" aria-label={t.h1}>
          {groups.map((group) => {
            const visible = group.municipalities.slice(0, HUB_VISIBLE);
            const rest = group.municipalities.slice(HUB_VISIBLE);
            return (
              <section key={group.comarca} className="mt-8" aria-labelledby={comarcaAnchor(group.comarca)}>
                <h2 id={comarcaAnchor(group.comarca)} className="text-lg">
                  {group.comarca}
                </h2>
                <p className="mt-1 text-sm">
                  <span className="text-[var(--color-muted)]">{t.towns(group.municipalities.length)} · </span>
                  <Link href={comarcaPath(locale, group.slug)}>{t.table(group.comarca, group.municipalities.length)}</Link>
                </p>
                {/* ~900 items on one page: styles sit on the lists, not on each item, to keep the HTML small. */}
                <ul className="mt-3 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3 [&_small]:block [&_small]:text-xs [&_small]:text-[var(--color-muted)]">
                  {visible.map((m) => (
                    <li key={m.slug}>
                      <Link href={municipalityPath(locale, m.slug)}>{displayName(m, locale)}</Link>
                      <small>{m.local.length > 0 ? joinList(m.local.map((d) => dayMonth(d, locale)), locale) : t.byNucleus}</small>
                    </li>
                  ))}
                </ul>
                {rest.length > 0 ? (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm">{t.more(rest.length)}</summary>
                    <ul className="mt-2 list-none columns-2 gap-x-6 p-0 text-sm sm:columns-3 lg:columns-4 [&>li]:break-inside-avoid [&>li]:py-0.5">
                      {rest.map((m) => (
                        <li key={m.slug}>
                          <Link href={municipalityPath(locale, m.slug)}>{displayName(m, locale)}</Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </section>
            );
          })}
        </nav>

        {SNAPSHOT.excluded.length > 0 ? (
          <section className="mt-12" aria-labelledby="ci-hol-excluded">
            <h2 id="ci-hol-excluded">{t.excludedTitle}</h2>
            <p className="ci-measure mt-3">{t.excludedLead}</p>
            <ul className="mt-3 list-none columns-1 gap-x-6 p-0 text-sm sm:columns-2 lg:columns-3 [&>li]:break-inside-avoid [&>li]:py-0.5 [&_span]:text-[var(--color-muted)]">
              {[...SNAPSHOT.excluded]
                .sort((a, b) => a.name.localeCompare(b.name, "ca"))
                .map((e) => (
                  <li key={e.ine}>
                    {/* A council that has approved its 2027 days has a page with them (17 Nov 2026). */}
                    {unlistedTownBySlug(slugify(e.name)) ? <Link href={municipalityPath(locale, slugify(e.name))}>{show(e.name)}</Link> : show(e.name)}{" "}
                    <span>({e.comarca})</span>
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        <GuideLinks keys={["holidayToday", "workCalendar", "localHolidays", "shops", "metroHours", "school", "decemberBridge"]} locale={locale} title={t.guidesTitle} />

        <Sources keys={["localOrder", "amendment", "openData", "regional2026", "regional2027", "population"]} locale={locale} title={t.sourcesTitle} />
        <ShareBar locale={locale} path={crumbPath(hubCrumbs(locale))} title={t.h1} contentType="holidays_hub" variant="full" />
      </div>
    </article>
  );
}
