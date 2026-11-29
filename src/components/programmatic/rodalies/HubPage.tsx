import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { PageByline } from "@/components/PageByline";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TopicPhoto } from "@/components/TopicPhoto";
import { renderInline } from "@/lib/content/inline";
import { getMessages } from "@/lib/i18n";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { alertsAnswer, hubCopy, lineStatus, lineStatusNote } from "@/lib/programmatic/rodalies/copy";
import type { AlertsOk } from "@/lib/programmatic/rodalies/types";
import { LINES, SNAPSHOT } from "@/lib/programmatic/rodalies/data";
import { officialUrl } from "@/lib/programmatic/rodalies/official";
import { hubPath, hubTranslations } from "@/lib/programmatic/rodalies/paths";
import { hubTimetable } from "@/lib/programmatic/rodalies/timetable-copy";
import { breadcrumbSchema, graph } from "@/lib/seo/jsonld";

import { lineHrefs, lineNames } from "./LinePage";
import { Compensation, LinkList, Paragraphs, Sources } from "./parts";
import { RodaliesLive } from "./RodaliesLive";
import { HubTimetableSection } from "./Timetable";

export function hubCrumbs(locale: Locale): Crumb[] {
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: "Rodalies", href: hubPath(locale) },
  ];
}

/**
 * The family's index: live notices on every line, the lines, where each goes,
 * and each line's first and last train (Renfe's GTFS snapshot; `today`, Madrid,
 * only hides it once Renfe's file has ended).
 */
export function HubPage({ locale, initial = null, today }: { locale: Locale; initial?: AlertsOk | null; today: string }) {
  const t = hubCopy(locale);
  const timetable = hubTimetable(LINES, locale, today);
  const crumbs = hubCrumbs(locale);
  const answer = initial ? alertsAnswer(locale, initial, null) : null;
  const statusNote = lineStatusNote(locale, initial);

  return (
    <>
      <SiteHeader locale={locale} translations={hubTranslations()} activeSection={null} />
      <main id="main">
        <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
          <div className="ci-shell py-5 md:py-8 lg:py-12">
            <Breadcrumbs items={crumbs} locale={locale} />
            <h1 className="ci-measure">{t.h1}</h1>
            {answer ? <p className="ci-measure mt-4 text-lg">{renderInline(answer)}</p> : null}
            <p className={`ci-measure ${answer ? "mt-3 text-base" : "mt-4 text-lg"} text-[var(--color-ink-soft)]`}>{t.lead}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--color-muted)]">
              <span className="ci-verified">
                <span className="ci-verified-dot" aria-hidden="true" />
                <time dateTime={SNAPSHOT.readOn}>{t.readLine}</time>
              </span>
            </div>
            <PageByline locale={locale} path={crumbPath(crumbs)} name={t.h1} reviewedOn={SNAPSHOT.readOn} />
            <ShareBar locale={locale} path={crumbPath(crumbs)} title={t.h1} contentType="rodalies_hub" />
          </div>
        </header>

        <div className="ci-shell py-10">
          <div className="ci-prose">
            <h2 id="avisos">{t.liveTitle}</h2>
            <RodaliesLive
              locale={locale}
              intlLocale={INTL_LOCALE[locale]}
              line={null}
              lineNames={lineNames()}
              lineHrefs={lineHrefs(locale)}
              statusUrl={officialUrl.status(locale)}
              initial={initial}
            />

            {t.visitorTitle ? (
              <>
                <h2 id="visitors">{t.visitorTitle}</h2>
                <Paragraphs items={t.visitor} />
              </>
            ) : null}

            <h2 id="linies">{t.linesTitle}</h2>
            <p className="text-sm text-[var(--color-muted)]">
              {t.linesNote}
              {statusNote ? ` ${statusNote}` : null}
            </p>
            {t.groups.map((group) => (
              <section key={group.label} aria-label={group.label}>
                <h3>{group.label}</h3>
                <ul>
                  {group.lines.map((line) => {
                    const status = lineStatus(locale, initial, line.id);
                    return (
                      <li key={line.id}>
                        {line.href ? <Link href={line.href}>{line.name}</Link> : <strong>{line.name}</strong>}
                        {status ? ` (${status})` : null}: {line.journey}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}

            {timetable ? <HubTimetableSection table={timetable} id="horaris" /> : null}

            <h2 id="estacions">{t.stationsTitle}</h2>
            <p className="text-sm text-[var(--color-muted)]">{t.stationsNote}</p>
            <div className="ci-table-scroll mt-4">
              <table className="ci-local-table">
                <thead>
                  <tr>
                    <th scope="col">{t.stationHeaders[0]}</th>
                    <th scope="col">{t.stationHeaders[1]}</th>
                  </tr>
                </thead>
                <tbody>
                  {t.stations.map((station) => (
                    <tr key={station.name}>
                      <td>{station.name}</td>
                      <td>{station.lines}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="incidencies">{t.disruptionTitle}</h2>
            <Paragraphs items={t.disruption} />

            <Compensation copy={t.compensation} id="reclamar" />

            <LinkList title={t.relatedTitle} id="ci-rodalies-related" links={t.related} />

            <Sources title={t.sourcesTitle} note={t.sourcesNote} items={t.sources} locale={locale} />
            <TopicPhoto path={crumbPath(crumbs)} locale={locale} />
          </div>
          <ShareBar locale={locale} path={crumbPath(crumbs)} title={t.h1} contentType="rodalies_hub" variant="full" />
        </div>
      </main>
      <JsonLd json={graph([breadcrumbSchema(crumbs)])} />
      <SiteFooter locale={locale} />
    </>
  );
}
