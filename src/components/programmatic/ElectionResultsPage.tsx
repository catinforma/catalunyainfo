import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { JsonLd } from "@/components/JsonLd";
import { ContinueReading } from "@/components/ContinueReading";
import { NextStep } from "@/components/NextStep";
import { ReturnStep } from "@/components/ReturnStep";
import { PlacePhoto } from "@/components/PlacePhoto";
import { TownHub } from "@/components/TownHub";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { IntentLink } from "@/components/nav/IntentLink";
import { MesaSection } from "@/components/programmatic/ElectionMesaSection";
import { PollingSection } from "@/components/programmatic/ElectionPollingSection";
import { ElectionDayStatus } from "@/components/programmatic/ElectionDayStatus";
import { ElectionDayCallout } from "@/components/programmatic/ElectionDayCallout";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { SourceMethod } from "@/components/SourceMethod";
import { electionSourceMethod } from "@/lib/programmatic/elections/source-method";
import { slugifyAnchor, type Block } from "@/lib/content/blocks";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { renderInline } from "@/lib/content/inline";
import { photoImageObject, townPhoto } from "@/lib/content/place-photos";
import { electionTownNextStep } from "@/lib/engagement/next-step";
import { pathsIn, townFamilyOnward } from "@/lib/engagement/continue-templates";
import { returnStepForElectionTown } from "@/lib/engagement/return-step";
import { townHub } from "@/lib/engagement/town-hub";
import { getMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { electionPhase } from "@/lib/programmatic/elections/election-day";
import { buildElectionPage, townElectionDay, type Table } from "@/lib/programmatic/elections/model";
import { comarcaOf, comarcaPath, electionPath, electionTranslations, hubMeta, hubPath, isComarcaLocale, placeName } from "@/lib/programmatic/elections/pages";
import { electionDataset } from "@/lib/programmatic/elections/structured";
import type { Municipality } from "@/lib/programmatic/elections/types";
import { breadcrumbSchema, faqSchema, graph } from "@/lib/seo/jsonld";

/**
 * One municipality's election results. Everything is in the server HTML and
 * comes from the committed snapshot: no database, no fetch. Two things depend
 * on the date: the election-day block (28 Nov - 7 Dec 2026), decided on the
 * server from the render time (the route regenerates every 5 minutes), and
 * the 29N countdown line, computed in the browser.
 */
export function electionCrumbs(locale: Locale, m: Municipality): Crumb[] {
  const t = getMessages(locale);
  // Catalan and Spanish have a page per comarca between the hub and the town.
  const comarca = isComarcaLocale(locale) ? [{ label: m.comarca, href: comarcaPath(locale, comarcaOf(m).slug) }] : [];
  return [
    { label: t.common.home, href: `/${locale}/` },
    { label: hubMeta(locale).h1, href: hubPath(locale) },
    ...comarca,
    { label: placeName(m, locale), href: electionPath(locale, m.slug) },
  ];
}

export function ElectionResultsPage({ locale, municipality }: { locale: Locale; municipality: Municipality }) {
  // Server clock at render time, never the reader's: the cached HTML carries the phase (election-day.ts).
  const now = new Date();
  const phase = electionPhase(now);
  const model = buildElectionPage(municipality, locale, undefined, phase, now);
  const day = townElectionDay(municipality, locale, phase, model.polling, undefined, now);
  const crumbs = electionCrumbs(locale, municipality);
  const faqBlock = { type: "faq", items: model.faq } as Block;
  // 27 Nov 2026 (batch 8U): the seasonal link at the foot (lib/engagement/continue-templates.ts), which never repeats a
  // link of the "keep it" block, the next-step box, the election-day block, the town hub or any link of the model
  // (its sections, the town lists, the election guides list).
  const onward = townFamilyOnward({
    self: electionPath(locale, municipality.slug),
    locale,
    today: todayInCatalonia(),
    steps: [
      returnStepForElectionTown(municipality.slug, locale, crumbPath(crumbs), todayInCatalonia()),
      electionTownNextStep(locale, crumbPath(crumbs), todayInCatalonia()),
    ],
    hub: townHub(municipality.slug, locale, "elections", todayInCatalonia()),
    links: pathsIn([model, day]).map((href) => ({ href })),
    markdown: [],
  });

  const sections = [
    model.slot.title,
    ...(model.mesa ? [model.mesa.title] : []),
    model.polling.title,
    model.municipal.title,
    model.seats.title,
    model.next.title,
    model.congress.title,
    model.parliament.title,
    model.turnout.title,
    model.census.title,
  ];
  const id = (title: string) => slugifyAnchor(title);

  return (
    <>
      <SiteHeader locale={locale} translations={electionTranslations(municipality)} activeSection={null} />
      <main id="main">
        <article>
          <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
            <div className="ci-shell py-5 md:py-8 lg:py-12">
              <Breadcrumbs items={crumbs} locale={locale} />
              <h1 className="ci-measure">{model.h1}</h1>
              {/* Hidden on phones like the site's standfirst: the facts block that follows answers first. */}
              <p className="ci-measure mt-4 text-lg text-[var(--color-ink-soft)] max-md:hidden">{model.standfirst}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--color-muted)]">
                <span className="ci-verified">
                  <span className="ci-verified-dot" aria-hidden="true" />
                  <time dateTime={model.dataDate}>{model.readLine}</time>
                </span>
              </div>
              <ShareBar locale={locale} path={crumbPath(crumbs)} title={model.h1} contentType="elections_town" />
            </div>
          </header>

          <div className="ci-shell py-10">
            <div className="ci-article-layout">
              <div className="ci-prose">
                {/* 28 Nov - 7 Dec 2026: what matters that day, before anything else. */}
                <ElectionDayCallout block={day} />

                <section className="ci-margin-block" aria-label={model.h1}>
                  <dl className="ci-facts">
                    {model.facts.map((fact) => (
                      <div key={fact.label} className="contents">
                        <dt>{fact.label}</dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                {model.slot.results ? (
                  // The official 29N file is imported: the slot becomes the page's first results section.
                  <section id="29n" aria-labelledby={id(model.slot.title)}>
                    <h2 id={id(model.slot.title)}>{model.slot.title}</h2>
                    <p>{model.slot.results.summary}</p>
                    <ResultsTable table={model.slot.results.table} />
                    {model.slot.md.map((text) => (
                      <p key={text}>{renderInline(text)}</p>
                    ))}
                  </section>
                ) : (
                  <section id="29n" aria-labelledby={id(model.slot.title)} className="ci-callout ci-callout-info">
                    <h2 id={id(model.slot.title)} className="!mt-0 font-sans text-base font-semibold">
                      {model.slot.title}
                    </h2>
                    <p className="mt-1">
                      <ElectionDayStatus lines={model.slot.lines} />
                    </p>
                    {model.slot.md.map((text) => (
                      <p key={text} className="mt-2">
                        {renderInline(text)}
                      </p>
                    ))}
                  </section>
                )}

                <SourceMethod spec={electionSourceMethod(model.dataDate)} locale={locale} />

                {/* The "keep it" block (lib/engagement/return-step.ts): the WhatsApp alert, the town's calendar, "is today a holiday?". */}
                <ReturnStep step={returnStepForElectionTown(municipality.slug, locale, crumbPath(crumbs), todayInCatalonia())} locale={locale} />

                {/* Time-bound and compact (excuses are due within 7 days of the notice): before the polling places. */}
                {model.mesa ? <MesaSection mesa={model.mesa} headingId={id(model.mesa.title)} /> : null}

                <PollingSection polling={model.polling} headingId={id(model.polling.title)} />

                {/* The next useful step (lib/engagement/next-step.ts): the postal vote while it can be requested, then results night. */}
                <NextStep step={electionTownNextStep(locale, crumbPath(crumbs), todayInCatalonia())} locale={locale} />

                {/* The town's licensed photograph (lib/content/place-photos.ts): after the 29N slot, the mesa and
                    the polling places, so the election-day answers keep their place; lazy-loaded. */}
                <PlacePhoto photo={townPhoto(municipality.slug, locale)} locale={locale} />

                <h2 id={id(model.municipal.title)}>{model.municipal.title}</h2>
                <p>{model.municipal.summary}</p>
                <ResultsTable table={model.municipal.table} />
                <p>{model.municipal.mayorRule}</p>
                {model.municipal.mayor ? <p>{model.municipal.mayor}</p> : null}

                <h2 id={id(model.seats.title)}>{model.seats.title}</h2>
                {model.seats.md.map((text) => (
                  <p key={text}>{renderInline(text)}</p>
                ))}

                {/* 23 May 2027 (worker 46B, 4 Dec 2026): the next council's size and majority, right after how the 2023 one was elected. */}
                <h2 id={id(model.next.title)}>{model.next.title}</h2>
                {model.next.md.map((text) => (
                  <p key={text}>{renderInline(text)}</p>
                ))}

                <h2 id={id(model.congress.title)}>{model.congress.title}</h2>
                <p>{model.congress.summary}</p>
                <ResultsTable table={model.congress.table} />

                <h2 id={id(model.parliament.title)}>{model.parliament.title}</h2>
                <p>{model.parliament.summary}</p>
                <ResultsTable table={model.parliament.table} />

                <h2 id={id(model.turnout.title)}>{model.turnout.title}</h2>
                <ResultsTable table={model.turnout.table} />

                <h2 id={id(model.census.title)}>{model.census.title}</h2>
                {model.census.md.map((text) => (
                  <p key={text}>{renderInline(text)}</p>
                ))}

                <section>
                  <h2>{model.faqTitle}</h2>
                  <dl className="m-0">
                    {model.faq.map((item) => (
                      <div key={item.question} className="border-b border-[var(--color-rule)] py-4 last:border-b-0">
                        <dt className="font-semibold">{item.question}</dt>
                        <dd className="m-0 mt-1 text-[var(--color-ink-soft)]">{item.answer}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                {/* The town's other pages (lib/engagement/town-hub.ts), led by its holiday page. */}
                <TownHub hub={townHub(municipality.slug, locale, "elections", todayInCatalonia())} />
                {/* The page for the days ahead (the Christmas calendar, the lottery, New Year's Eve, Reis) that no box of this page links. */}
                <ContinueReading data={onward} locale={locale} className="my-6" />

                <nav aria-labelledby="ci-elections-siblings">
                  <h2 id="ci-elections-siblings">{model.siblings.title}</h2>
                  {model.siblings.groups.map((group) => (
                    <div key={group.label} className="mt-3">
                      <p className="ci-label">{group.label}</p>
                      <ul className="mt-1 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
                        {group.links.map((item) => (
                          <li key={item.href} className="!mt-0">
                            {/* No prefetch: each town link would pull an RSC payload from the origin (Cloudflare never caches them). */}
                            <Link href={item.href} prefetch={false}>
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {model.siblings.comarca ? (
                    <p className="mt-3">
                      <IntentLink href={model.siblings.comarca.href}>{model.siblings.comarca.label}</IntentLink>
                    </p>
                  ) : null}
                  <p className="mt-3">
                    <IntentLink href={model.siblings.hub.href}>{model.siblings.hub.label}</IntentLink>
                  </p>
                </nav>

                <nav aria-labelledby="ci-elections-related">
                  <h2 id="ci-elections-related">{model.related.title}</h2>
                  <ul>
                    {model.related.links.map((item) => (
                      <li key={item.href}>
                        <IntentLink href={item.href}>{item.label}</IntentLink>
                      </li>
                    ))}
                  </ul>
                </nav>

                <section className="mt-12">
                  <h2 className="font-sans text-base font-semibold">{model.sources.title}</h2>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">{model.sources.note}</p>
                  <ol className="ci-sources mt-3">
                    {model.sources.items.map((source) => (
                      <li key={source.url}>
                        <span>
                          <a href={source.url} rel="noopener nofollow" target="_blank">
                            {source.name}
                          </a>
                          <span className="text-[var(--color-muted)]"> — {source.publisher}</span>
                          <span className="ml-1 text-xs text-[var(--color-faint)]">({source.updated})</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                  <SourcesPolicyLink locale={locale} />
                </section>
              </div>

              <div className="ci-article-aside hidden lg:block">
                <nav aria-labelledby="ci-toc">
                  <h2 id="ci-toc" className="ci-label mb-2 font-sans">
                    {getMessages(locale).meta.inThisPage}
                  </h2>
                  <ol className="m-0 list-none border-l border-[var(--color-rule)] p-0 text-sm">
                    {sections.map((title) => (
                      <li key={title} className="pl-3">
                        <a href={`#${id(title)}`} className="block py-1 no-underline">
                          {title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </div>
            </div>
            <ShareBar locale={locale} path={crumbPath(crumbs)} title={model.h1} contentType="elections_town" variant="full" />
          </div>
        </article>
      </main>
      <JsonLd
        json={graph([
          breadcrumbSchema(crumbs),
          electionDataset(municipality, locale, model.h1),
          faqSchema([faqBlock]),
          photoImageObject(townPhoto(municipality.slug, locale), electionPath(locale, municipality.slug)),
        ])}
      />
      <SiteFooter locale={locale} />
    </>
  );
}

/**
 * Same markup as the site's table block (stacked cards on a phone), but the
 * cells are plain text: list names are printed exactly as the source writes
 * them, never through the inline formatter.
 */
function ResultsTable({ table }: { table: Table }) {
  const cell = (value: string, j: number) => {
    if (j > 0) return value;
    const [short, ...rest] = value.split("\n");
    const name = rest.join(" ");
    return (
      <>
        <span className="font-semibold">{short}</span>
        {name && name !== short ? <small className="block text-[var(--color-muted)]">{name}</small> : null}
      </>
    );
  };
  return (
    <div className="ci-table-wrap">
      <table className="ci-table" role="table">
        <caption>{table.caption}</caption>
        <thead>
          <tr role="row">
            {table.headers.map((header) => (
              <th key={header} scope="col" role="columnheader">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...table.rows, ...table.footRows].map((row, i) => (
            <tr key={`${i}-${row[0]}`} role="row">
              {row.map((value, j) =>
                j === 0 ? (
                  <th key={j} scope="row" role="rowheader" className="min-w-[10rem] font-normal" data-label={table.headers[j]}>
                    {cell(value, j)}
                  </th>
                ) : (
                  <td key={j} role="cell" data-label={table.headers[j]} className="ci-numeric whitespace-nowrap">
                    {value}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-[var(--color-rule)] px-3 py-2 text-xs text-[var(--color-muted)]">{table.note}</p>
    </div>
  );
}
