import { AdSlot } from "@/components/AdSlot";
import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { PageByline } from "@/components/PageByline";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TopicPhoto } from "@/components/TopicPhoto";
import type { Block } from "@/lib/content/blocks";
import { renderInline } from "@/lib/content/inline";
import { getMessages } from "@/lib/i18n";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { alertsAnswer, lineCopy, siblingLinks, stationConnections } from "@/lib/programmatic/rodalies/copy";
import { LINES, SNAPSHOT } from "@/lib/programmatic/rodalies/data";
import { OFFICIAL_VERIFIED, officialUrl } from "@/lib/programmatic/rodalies/official";
import { hubPath, linePath, lineTranslations, type LineLocale } from "@/lib/programmatic/rodalies/paths";
import { timetableFaq, timetableLinks, timetableLinksLabel, timetableView } from "@/lib/programmatic/rodalies/timetable-copy";
import type { AlertsOk, LineId, SnapshotLine } from "@/lib/programmatic/rodalies/types";
import { breadcrumbSchema, faqSchema, graph } from "@/lib/seo/jsonld";

import { Compensation, Faq, LinkList, Paragraphs, Sources } from "./parts";
import { RodaliesLive } from "./RodaliesLive";
import { TimetableSection } from "./Timetable";

export function lineNames(): Record<string, string> {
  return Object.fromEntries(LINES.map((l) => [l.id, l.name]));
}

export function lineHrefs(locale: Locale): Partial<Record<LineId, string>> {
  return Object.fromEntries(LINES.map((l) => [l.id, linePath(locale, l.id)]));
}

export function lineCrumbs(line: SnapshotLine, locale: LineLocale): Crumb[] {
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: "Rodalies", href: hubPath(locale) },
    { label: line.name, href: linePath(locale, line.id) },
  ];
}

/**
 * One line's page. The facts come from the committed snapshots (lines and
 * stations; the timetable summary from Renfe's GTFS) and the verified
 * official links (no database); the notices are the ones the route read at
 * render (`initial`, every five minutes at most, printed with the time they
 * were read), which the browser reads again (RodaliesLive). `today` (Madrid,
 * from the route) only hides the timetable once Renfe's file has ended.
 */
export function LinePage({ line, locale, initial = null, today }: { line: SnapshotLine; locale: LineLocale; initial?: AlertsOk | null; today: string }) {
  const t = lineCopy(line, locale);
  const answer = initial ? alertsAnswer(locale, initial, line) : null;
  const crumbs = lineCrumbs(line, locale);
  const sibling = siblingLinks(line.id, locale);
  const timetable = timetableView(line, locale, today);
  const faq = [...timetableFaq(line, locale, today), ...t.faq];
  const faqBlock = { type: "faq", items: faq } as Block;
  const toc = [
    { id: "avisos", label: t.liveTitle },
    ...(timetable ? [{ id: timetable.id, label: timetable.title }] : []),
    { id: "estacions", label: t.stationsTitle },
    { id: "horaris", label: t.officialTitle },
    { id: "incidencies", label: t.disruptionTitle },
    { id: "reclamar", label: t.compensation.title },
  ];

  return (
    <>
      <SiteHeader locale={locale} translations={lineTranslations(line.id)} activeSection={null} />
      <main id="main">
        <article>
          <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
            <div className="ci-shell py-5 md:py-8 lg:py-12">
              <Breadcrumbs items={crumbs} locale={locale} />
              <p className="ci-label mb-3 max-md:hidden">{t.kicker}</p>
              <h1 className="ci-measure">{t.h1}</h1>
              {answer ? <p className="ci-measure mt-4 text-lg">{renderInline(answer)}</p> : null}
              <p className={`ci-measure ${answer ? "mt-3 text-base" : "mt-4 text-lg"} text-[var(--color-ink-soft)]`}>{t.lead}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--color-muted)]">
                <span className="ci-verified">
                  <span className="ci-verified-dot" aria-hidden="true" />
                  <time dateTime={SNAPSHOT.readOn}>{t.readLine}</time>
                </span>
              </div>
              <PageByline locale={locale} path={crumbPath(crumbs)} name={t.h1} reviewedOn={OFFICIAL_VERIFIED} />
              <ShareBar locale={locale} path={crumbPath(crumbs)} title={t.h1} contentType="rodalies_line" />
            </div>
          </header>

          <div className="ci-shell py-10">
            <div className="ci-article-layout">
              <div className="ci-prose">
                <h2 id="avisos">{t.liveTitle}</h2>
                <RodaliesLive
                  locale={locale}
                  intlLocale={INTL_LOCALE[locale]}
                  line={line.id}
                  lineNames={lineNames()}
                  lineHrefs={lineHrefs(locale)}
                  statusUrl={officialUrl.status(locale)}
                  initial={initial}
                />

                {t.familyNote ? <p className="mt-4">{renderInline(t.familyNote)}</p> : null}

                <section className="ci-margin-block" aria-label={line.name}>
                  <dl className="ci-facts">
                    {t.facts.map((fact) => (
                      <div key={fact.label} className="contents">
                        <dt>{fact.label}</dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                {timetable ? <TimetableSection view={timetable} /> : null}

                <AdSlot kind="top" locale={locale} path={crumbPath(lineCrumbs(line, locale))} />
                <h2 id="estacions">{t.stationsTitle}</h2>
                <p className="text-sm text-[var(--color-muted)]">{t.stationsNote}</p>
                <div className="ci-table-scroll mt-4">
                  <table className="ci-local-table">
                    <thead>
                      <tr>
                        <th scope="col">{t.stationHeaders[0]}</th>
                        <th scope="col">{t.stationHeaders[1]}</th>
                        <th scope="col">{t.stationHeaders[2]}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {line.stations.map((station) => (
                        <tr key={station.id}>
                          <td>{station.name}</td>
                          <td>{station.accessible ? t.yes : t.no}</td>
                          <td>{stationConnections(station, locale)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h2 id="horaris">{t.officialTitle}</h2>
                <ul>
                  {t.official.map((text) => (
                    <li key={text}>{renderInline(text)}</li>
                  ))}
                </ul>

                <h2 id="incidencies">{t.disruptionTitle}</h2>
                <Paragraphs items={t.disruption} />

                <Compensation copy={t.compensation} id="reclamar" />

                <Faq title={t.faqTitle} items={faq} />

                <nav aria-labelledby="ci-rodalies-siblings">
                  <h2 id="ci-rodalies-siblings">{t.siblingsTitle}</h2>
                  {sibling.shared.length > 0 ? (
                    <div className="mt-3">
                      <p className="ci-label">{t.sharedLabel}</p>
                      <ul className="mt-1">
                        {sibling.shared.map((item) => (
                          <li key={item.href}>
                            <Link href={item.href}>{item.label}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {sibling.group.length > 0 ? (
                    <div className="mt-3">
                      <p className="ci-label">{t.groupLabel}</p>
                      <ul className="mt-1">
                        {sibling.group.map((item) => (
                          <li key={item.href}>
                            <Link href={item.href}>{item.label}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <div className="mt-3">
                    <p className="ci-label">{timetableLinksLabel(locale)}</p>
                    <p className="mt-1">
                      {timetableLinks(LINES, line.id, locale).map((item, i) => (
                        <span key={item.href}>
                          {i > 0 ? " · " : null}
                          <Link href={item.href}>{item.label}</Link>
                        </span>
                      ))}
                    </p>
                  </div>
                  <p className="mt-3">
                    <Link href={t.hubLink.href}>{t.hubLink.label}</Link>
                  </p>
                </nav>

                <LinkList title={t.relatedTitle} id="ci-rodalies-related" links={t.related} />

                <Sources title={t.sourcesTitle} note={t.sourcesNote} items={t.sources} locale={locale} />
                <TopicPhoto path={crumbPath(crumbs)} locale={locale} />
              </div>

              <div className="ci-article-aside hidden lg:block">
                <nav aria-labelledby="ci-toc">
                  <h2 id="ci-toc" className="ci-label mb-2 font-sans">
                    {getMessages(locale).meta.inThisPage}
                  </h2>
                  <ol className="m-0 list-none border-l border-[var(--color-rule)] p-0 text-sm">
                    {toc.map((item) => (
                      <li key={item.id} className="pl-3">
                        <a href={`#${item.id}`} className="block py-1 no-underline">
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </div>
            </div>
            <ShareBar locale={locale} path={crumbPath(crumbs)} title={t.h1} contentType="rodalies_line" variant="full" />
          </div>
        </article>
      </main>
      <JsonLd json={graph([breadcrumbSchema(crumbs), faqSchema([faqBlock])])} />
      <SiteFooter locale={locale} />
    </>
  );
}
