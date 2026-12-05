import Image from "next/image";
import Link from "next/link";

import { AdSlot } from "@/components/AdSlot";
import { BlockRenderer, type BlockContext } from "@/components/blocks/BlockRenderer";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { EntryCard } from "@/components/EntryCard";
import { IntentLink } from "@/components/nav/IntentLink";
import { NextStep } from "@/components/NextStep";
import { ContinueReading } from "@/components/ContinueReading";
import { Fold } from "@/components/Fold";
import { ReturnStep } from "@/components/ReturnStep";
import { UsefulNow } from "@/components/UsefulNow";
import { CalculatorLine } from "@/components/CalculatorLine";
import { VerifiedStamp } from "@/components/VerifiedStamp";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { SourceMethod } from "@/components/SourceMethod";
import { PageFeedback } from "@/components/PageFeedback";
import { RecentNews } from "@/components/RecentNews";
import { ShareBar } from "@/components/share/ShareBar";
import { PreferredSource } from "@/components/share/PreferredSource";
import { preferredSourceForEntry } from "@/lib/share/preferred-source";
import { FollowChannel } from "@/components/share/FollowChannel";
import { entryTopAdIndex } from "@/lib/ads/placement";
import { isDailyFollowPage } from "@/lib/share/channel";
import { headingId, tableOfContents } from "@/lib/content/blocks";
import { continueReading, storedRelated } from "@/lib/engagement/continue-reading";
import { withoutPaths } from "@/lib/engagement/next-step-core";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { renderInline } from "@/lib/content/inline";
import { MOST_READ, MOST_READ_COPY, mostReadFor } from "@/lib/content/most-read";
import type { EntryDetail } from "@/lib/content/types";
import { entryCalculatorLine } from "@/lib/engagement/calculator-line";
import { entryNextStep, nextStepIndex } from "@/lib/engagement/next-step";
import { returnStepForEntry } from "@/lib/engagement/return-step";
import { usefulNow } from "@/lib/engagement/useful-now";
import { MORE_FACTS_LABEL, answerFirstEnabled, answerFirstLayout, type AnswerSummary } from "@/lib/layout/answer-first";
import { HERO_SIZES } from "@/lib/layout/hero-image";
import { publicSourceRef } from "@/lib/content/source-ref";
import { formatDate, formatDateAndTime, formatDateNumeric, formatDistance, formatDuration, isoDate } from "@/lib/format";
import { getMessages, interpolate } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { SECTION_KEYS, sectionPath, type SectionKey } from "@/lib/i18n/routes";
import { articleDates } from "@/lib/seo/article-dates";
import { isNewsArticle } from "@/lib/seo/news-cycle";
import { NEWS_APPROVAL_NOTE, newsHubLink, newsHubTopLine } from "@/lib/news/hub-line";
import { electionGuideSourceMethod } from "@/lib/programmatic/elections/source-method";

/** Source lists longer than this fold after the first SOURCES_SHOWN (3 Dec 2026, lot 33B). */
const SOURCES_FOLD_OVER = 8;
const SOURCES_SHOWN = 5;
const SOURCES_MORE: Record<Locale, string> = {
  ca: "Les altres {n} fonts",
  es: "Las otras {n} fuentes",
  en: "The other {n} sources",
};

/**
 * The content page.
 *
 * Layout follows the map-margin idea: prose in the main column, and a
 * marginalia rail carrying the facts a reader came for — coordinates, the
 * official source, the distance, the last verification. On narrow screens the
 * rail moves directly under the H1, because on a phone the practical answer
 * should arrive before the prose, not after it.
 *
 * Everything below is rendered on the server. The initial HTML carries the H1,
 * the standfirst, the full body, the breadcrumbs and every internal link.
 */
export function EntryArticle({
  entry,
  context,
  crumbs,
}: {
  entry: EntryDetail;
  context: BlockContext;
  crumbs: Crumb[];
}) {
  const locale = entry.locale;
  const t = getMessages(locale);
  const published = entry.publishedAt;
  const dates = articleDates(entry);
  const news = isNewsArticle(entry);
  const newsHub = entry.type === "news" ? newsHubLink(entry.body, locale) : null;
  // Answer-first pages (lib/layout/answer-first.ts): summary under the byline,
  // then the photo and the body; supporting boxes after the body.
  const answerFirst = answerFirstEnabled(entry.key);
  const layout = answerFirst ? answerFirstLayout(entry.body, locale) : null;
  const body = layout ? layout.body : entry.body;
  const endBlocks = layout ? layout.end : [];
  const toc = tableOfContents([...body, ...endBlocks]);
  const h2Toc = toc.filter((item) => item.level === 2);
  const mostRead = answerFirst ? mostReadFor(locale, entry.href, todayInCatalonia()) : [];
  // "Siguiente paso útil" (lib/engagement/next-step.ts): under the answer-first
  // summary, or after the answer in the body (key facts, else the lead).
  const step = entryNextStep({ href: entry.href, key: entry.key, locale }, todayInCatalonia());
  // Strike and election pages (25 Nov 2026, lib/engagement/return-step.ts): the compact "keep it" block
  // takes that place (the WhatsApp alert and short links to what a reader reuses), and the longer
  // "next useful step" box moves down, before "Útil ahora".
  const ret = returnStepForEntry({ href: entry.href, key: entry.key, locale }, todayInCatalonia());
  const nextStepInSummary = Boolean(step && layout?.summary);
  const returnInSummary = Boolean(ret && layout?.summary);
  // "Útil ahora" (lib/engagement/useful-now.ts): strike pages hand on to the
  // evergreen pages their readers need next, after the body.
  const useful = usefulNow({ href: entry.href, key: entry.key, locale }, step);
  const stepInsert = ret
    ? returnInSummary
      ? undefined
      : { at: nextStepIndex(body), node: <ReturnStep step={ret} locale={locale} /> }
    : step && !nextStepInSummary
      ? { at: nextStepIndex(body), node: <NextStep step={step} locale={locale} /> }
      : undefined;
  // (The 29N election line that stood here, 26 Nov-7 Dec 2026, was removed on 3 Dec 2026, batch 33A.)
  // Google's "Add to favorites" line (plan 14.1, 1 Dec 2026; lib/share/preferred-source.ts), after the first
  // answer block: the strike and election pages get it with their "keep it" block (ReturnStep); the holiday
  // hubs and the shops guide here. One onward call under the summary at most (batch 33A, 3 Dec 2026: the
  // phone's first screen is the answer, not a stack of boxes): when the "next useful step" box already sits
  // there, the line goes with the box after the first answer section of the body. The top ad keeps away from
  // it as from that box (entryTopAdIndex sees the same insert).
  const preferredNode = !ret && preferredSourceForEntry(entry.key) ? <PreferredSource locale={locale} /> : null;
  const preferredInSummary = Boolean(preferredNode && layout?.summary && !nextStepInSummary);
  const bodyInsert =
    preferredNode && !preferredInSummary
      ? stepInsert
        ? { at: stepInsert.at, node: <>{stepInsert.node}{preferredNode}</> }
        : { at: nextStepIndex(body), node: preferredNode }
      : stepInsert;
  // One calculator line after the body (holiday, election, shops, lottery, pay-dates and death guides), unless the page already links it.
  const electionSpec = electionGuideSourceMethod(entry);
  const calculatorLine = entryCalculatorLine({ href: entry.href, locale, body: entry.body }, step, todayInCatalonia());
  // 27 Nov 2026 (batch 8S): the "next useful step" box that strike and election pages show at the foot of the
  // page no longer repeats a link of the "keep it" block above it (the 26N page's box was the Spain strikes
  // hub, already the first link of its "keep it" block).
  const footStep = ret ? withoutPaths(step, ret.links.map((l) => l.href)) : null;
  // "Continua llegint" (lib/engagement/continue-reading.ts): the stored list shown as one box of three topical
  // links and one seasonal link, never a path another onward box of the page links; the rest of the list after it.
  const related = storedRelated(body, locale);
  const onward = related
    ? continueReading({
        entry: { href: entry.href, key: entry.key, locale },
        stored: related.items,
        exclude: [
          // 3 Dec 2026 (lot 33B): the "keep it" block's links are left out only when it sits in the body; in the
          // answer-first summary it is ~40 screens up, and the foot box is where the reader who read on decides
          // where to go next (the strike hubs: "is tomorrow a holiday?", the Spain strikes).
          ...(ret && !returnInSummary ? ret.links : []).map((l) => l.href),
          ...(ret ? (footStep?.links ?? []) : (step?.links ?? [])).map((l) => l.href),
          ...(calculatorLine?.links ?? []).map((l) => l.href),
          ...(useful?.links ?? []).map((l) => l.href),
          ...mostRead.map((item) => item.path),
        ],
        mostRead: answerFirst ? [] : mostReadFor(locale, entry.href, todayInCatalonia()).map((item) => ({ href: item.path, label: item.title })),
        today: todayInCatalonia(),
      })
    : null;
  const relatedHeading = related ? body[related.heading] : undefined;
  const onwardInsert =
    related && onward && relatedHeading?.type === "heading"
      ? { at: related.list, replace: true, node: <ContinueReading data={onward} locale={locale} labelledBy={headingId(relatedHeading)} /> }
      : undefined;

  // The top ad box (owner, 24 Nov 2026), in the body before the first block whose neighbours are text
  // (lib/ads/placement.ts entryTopAdIndex). Until the 28 Nov 2026 audit it stood before the body, right under
  // the phone index's jump links (and, on the strikes hub, under the summary's links); it is never next to
  // the "next useful step", the "keep reading" box or the end of the body either. No such place = no box.
  // Phones never see the sidebar index; long pages get it collapsed, without
  // JavaScript. On answer-first pages it sits under the summary, closed; on
  // the others (batch 33A, 3 Dec 2026) after the first answer section of the
  // body (the lead or key facts, where the "next useful step" box goes, and
  // after that box), no longer between the photo and the answer.
  const phoneToc =
    h2Toc.length > 4 ? (
      <details className={`ci-margin-block lg:hidden ${answerFirst ? "ci-answer-toc" : "my-6"}`}>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">
          {t.meta.inThisPage} ({h2Toc.length})
        </summary>
        <ol className="m-0 list-none p-0 text-sm">
          {h2Toc.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} className="block min-h-11 py-2 no-underline">
                {item.text}
              </a>
            </li>
          ))}
        </ol>
      </details>
    ) : null;
  const tocInsert = phoneToc && !layout?.summary ? { at: bodyInsert?.at ?? nextStepIndex(body), node: phoneToc } : undefined;

  const adAt = entryTopAdIndex(body, [bodyInsert, tocInsert, onwardInsert].filter((x): x is NonNullable<typeof x> => Boolean(x)));
  const adInsert = adAt === null ? undefined : { at: adAt, node: <AdSlot kind="top" locale={locale} path={entry.href} /> };

  const hero = entry.hero ? (
    <figure className="m-0 border-b border-[var(--color-rule)]">
      <Image
        src={entry.hero.url}
        alt={entry.hero.alt}
        width={entry.hero.width ?? 1920}
        height={entry.hero.height ?? 1080}
        // Full width, but phones at >= 2.5 dppx fetch a ~2x variant, not a
        // 3x-4x one (lib/layout/hero-image.ts).
        sizes={HERO_SIZES}
        // Next.js 16 deprecated `priority` in favour of `preload`. The hero
        // is the LCP element on most articles, so it is preloaded from the
        // head and fetched at high priority.
        preload
        fetchPriority="high"
        placeholder={entry.hero.blurDataUrl ? "blur" : "empty"}
        blurDataURL={entry.hero.blurDataUrl ?? undefined}
        // Capped at 32vw on phones so the opening paragraph reaches the
        // first screen (40vw on the pages without a summary until 3 Dec
        // 2026, batch 33A); the full 32rem from md up. The width/height
        // attributes reserve the box (no CLS).
        className="w-full object-cover max-h-[32vw] md:max-h-[32rem]"
        style={{
          objectPosition: `${entry.hero.focalX * 100}% ${entry.hero.focalY * 100}%`,
        }}
      />
      {entry.hero.caption || entry.hero.credit ? (
        <figcaption className="ci-shell py-2 text-xs text-[var(--color-muted)]">
          {entry.hero.caption}
          {entry.hero.credit ? (
            <span className="ml-2 text-[var(--color-faint)]">
              {entry.hero.creditUrl ? (
                <a href={entry.hero.creditUrl} rel="noopener nofollow" target="_blank">
                  {entry.hero.credit}
                </a>
              ) : (
                entry.hero.credit
              )}
              {entry.hero.license ? ` · ${entry.hero.license}` : null}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  ) : null;

  // One source line (the list above the fold and the folded rest share it).
  const sourceItem = (source: EntryDetail["sources"][number]) => (
    <li key={source.id}>
      <span>
        {source.url ? (
          <a href={source.url} rel="noopener nofollow" target="_blank">
            {source.name}
          </a>
        ) : (
          source.name
        )}
        {source.publisher ? (
          <span className="text-[var(--color-muted)]"> — {source.publisher}</span>
        ) : null}
        {/* Bulletin and publication date ("DOGC núm. 9551, 27.11.2025"), only in the pipeline's form: the note is free text in the admin editor. */}
        {publicSourceRef(source.note) ? <span className="text-[var(--color-muted)]">{source.publisher ? " " : " — "}{publicSourceRef(source.note)}</span> : null}
        {/* The read date is labelled as such: bare, it looked like the publication date of the text (25 Nov 2026 next to a 2025 order). */}
        {source.accessedAt ? (
          <span className="ml-1 text-xs text-[var(--color-faint)]">
            ({t.meta.accessedOn}{" "}
            <time dateTime={isoDate(source.accessedAt)}>
              {formatDateNumeric(source.accessedAt, locale)}
            </time>
            )
          </span>
        ) : null}
      </span>
    </li>
  );
  const sourcesShown = entry.sources.length > SOURCES_FOLD_OVER ? SOURCES_SHOWN : entry.sources.length;

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-4 md:py-8 lg:py-12">
          <Breadcrumbs items={crumbs} locale={locale} />

          {entry.category ? (
            <p className="ci-label mb-3 max-md:hidden">
              <IntentLink href={sectionPath(sectionFor(entry), locale)}>
                {entry.category.name}
              </IntentLink>
            </p>
          ) : null}

          <h1 className="ci-measure">{entry.title}</h1>

          {entry.excerpt ? (
            // The standfirst is hidden on phones, where the lead paragraph that
            // follows gives the answer; it stays in the HTML and the meta tags.
            <p className="ci-measure mt-4 text-lg text-[var(--color-ink-soft)] max-md:hidden">
              {entry.excerpt}
            </p>
          ) : null}

          {/* Phones (batch 33A, 3 Dec 2026): two short lines, the author and
              the verification stamp, then the date (`max-md:order-last`),
              instead of three; the share row is at the end of the article
              (ShareBar: the compact bar is md-up only). */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--color-muted)] md:mt-5 md:gap-x-5 md:gap-y-2">
            {/* The byline does not prefetch: on every article it pulled the
                author page's RSC payload from the origin on each view
                (Cloudflare never caches those). components/nav/IntentLink.tsx. */}
            {entry.author ? (
              <span>
                {t.meta.by}{" "}
                <Link prefetch={false} href={`${sectionPath("authors", locale)}${entry.author.slug}/`}>
                  {entry.author.name}
                </Link>
              </span>
            ) : null}
            {/* The same instants as datePublished/dateModified in the
                markup (lib/seo/article-dates.ts). News pages state the time
                too; a time is shown only when it is real. Phones get one
                date: the update when there is one, else the publication. */}
            {published ? (
              <span className={dates.showModified ? "max-md:hidden" : "max-md:order-last"}>
                {t.meta.publishedOn}{" "}
                <time dateTime={dates.publishedIso ?? undefined}>
                  {news ? formatDateAndTime(published, locale) : formatDate(published, locale)}
                </time>
              </span>
            ) : null}
            {dates.showModified || !published ? (
              <span className="max-md:order-last">
                {t.meta.updatedOn}{" "}
                <time dateTime={dates.modifiedIso}>
                  {news && dates.modifiedTimeKnown
                    ? formatDateAndTime(dates.modified, locale)
                    : formatDate(dates.modified, locale)}
                </time>
              </span>
            ) : null}
            <span className="max-md:hidden">{interpolate(t.meta.readingTime, { minutes: entry.readingMinutes })}</span>
            {entry.lastVerifiedAt ? (
              <VerifiedStamp date={entry.lastVerifiedAt} locale={locale} />
            ) : null}
          </div>

          {/* Service-news pieces of the last 7 days whose hub is this guide (lot 38A); nothing on the others.
              A piece shows the other way round: its hub, the evergreen guide, on the first screen (lot 46C,
              4 Dec 2026; read from the hub line that closes its body, lib/news/hub-line.ts). */}
          {entry.type === "news" ? (
            <>
              {/* Who approves a piece, under the byline (lot 47B): small and muted, lib/news/hub-line.ts. */}
              <p className="ci-measure mt-2 text-xs text-[var(--color-muted)]">{NEWS_APPROVAL_NOTE[locale]}</p>
              {newsHub ? (
                <p className="ci-measure mt-3 text-sm text-[var(--color-ink-soft)]">{renderInline(newsHubTopLine(locale, newsHub))}</p>
              ) : null}
            </>
          ) : (
            <RecentNews locale={locale} path={entry.href} className="ci-measure mt-3" />
          )}

          <ShareBar locale={locale} path={entry.href} title={entry.title} contentType={entry.type} />
        </div>
      </header>

      {layout?.summary ? (
        <div className="ci-shell pt-5 md:pt-8">
          <div className="ci-answer-wrap">
            <SummaryBox summary={layout.summary} context={context} locale={locale} />
            {ret ? (
              returnInSummary ? (
                <ReturnStep step={ret} locale={locale} />
              ) : null
            ) : nextStepInSummary ? (
              <NextStep step={step} locale={locale} className="mt-3" />
            ) : null}
            {preferredInSummary ? preferredNode : null}
            {phoneToc}
          </div>
        </div>
      ) : null}

      {layout?.summary && hero ? <div className="mt-5 md:mt-8">{hero}</div> : hero}

      <div className="ci-shell pt-6 pb-10 md:py-10">
        <div className="ci-article-layout">
          <div>
            {/* Marginalia on mobile, only when there are real facts: without
                them the rail is just the verified stamp the header already
                shows. */}
            {entry.place || entry.route || entry.event ? (
              <div className="mb-8 lg:hidden">
                <FactsRail entry={entry} />
              </div>
            ) : null}

            {/* The ad box near the start of the article (owner, 24 Nov 2026) goes in the body (adInsert):
                in the server HTML, so it moves nothing. */}
            <BlockRenderer body={body} context={context} insert={[bodyInsert, tocInsert, onwardInsert, adInsert]} />

            {/* The calculator its readers need next (lib/engagement/calculator-line.ts, 26 Nov 2026), right after the body. */}
            <CalculatorLine line={calculatorLine} className="mt-8" />

            {/* Answer-first pages: the boxes that used to stand between the
                answer and the first section ("Próximas huelgas y fechas",
                "Última verificación", "Lee también"), in their order. */}
            {endBlocks.length > 0 ? (
              <div className="ci-after-body mt-12">
                <BlockRenderer body={endBlocks} context={context} />
              </div>
            ) : null}

            {ret ? <NextStep step={footStep} locale={locale} className="mt-12" /> : null}

            <UsefulNow data={useful} locale={locale} />

            {/* Election guides (PLA-10K 0.6): official source, rule, date checked, who maintains it, method. */}
            {electionSpec ? <SourceMethod spec={electionSpec} locale={locale} className="ci-measure mt-12" /> : null}

            {entry.sources.length > 0 ? (
              <section className="ci-measure mt-12">
                <h2 id="ci-sources-heading" className="font-sans text-base font-semibold">
                  {t.meta.sources}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  {t.meta.sourcesNote}
                </p>
                {/* 3 Dec 2026 (lot 33B): a long list (the strike hubs cite 40-60 sources: 5,700 px on a phone) shows its
                    first SOURCES_SHOWN and folds the rest (components/Fold.tsx); every source stays in the HTML. */}
                {[entry.sources.slice(0, sourcesShown), entry.sources.slice(sourcesShown)].map((part, partIndex) =>
                  part.length === 0 ? null : partIndex === 1 ? (
                    <Fold key="more" summary={interpolate(SOURCES_MORE[locale], { n: part.length })} className="mt-3">
                      <ol className="ci-sources" style={{ counterReset: `source ${sourcesShown}` }}>
                        {part.map(sourceItem)}
                      </ol>
                    </Fold>
                  ) : (
                    <ol key="shown" className="ci-sources mt-3">
                      {part.map(sourceItem)}
                    </ol>
                  ),
                )}
                <SourcesPolicyLink locale={locale} />
              </section>
            ) : null}

            {entry.tags.length > 0 ? (
              <nav aria-label={t.meta.tags} className="ci-measure mt-10">
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0 text-xs">
                  {entry.tags.map((tag) => (
                    <li key={tag.id}>
                      <Link
                        href={`${sectionPath("topics", locale)}${tag.slug}/`}
                        className="inline-block rounded-[var(--radius-sm)] border border-[var(--color-rule-strong)] px-2 py-1 no-underline"
                      >
                        {tag.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            <ShareBar locale={locale} path={entry.href} title={entry.title} contentType={entry.type} variant="full" />

            <FollowChannel locale={locale} variant={isDailyFollowPage(entry.href) ? "daily" : "default"} />

            <div className="ci-measure mt-10">
              <PageFeedback locale={locale} path={entry.href} contentType={entry.type} copy={t.feedback} />
            </div>

            {entry.author?.bio ? (
              <div className="ci-measure mt-10 border-t border-[var(--color-rule)] pt-6">
                <div className="flex gap-4">
                  {entry.author.avatar ? (
                    <Image
                      src={entry.author.avatar.url}
                      alt={entry.author.avatar.alt || entry.author.name}
                      width={64}
                      height={64}
                      className="size-16 rounded-full object-cover"
                    />
                  ) : null}
                  <div>
                    <p className="font-semibold">
                      <Link prefetch={false} href={`${sectionPath("authors", locale)}${entry.author.slug}/`}>
                  {entry.author.name}
                </Link>
                    </p>
                    {entry.author.jobTitle ? (
                      <p className="text-xs text-[var(--color-muted)]">
                        {entry.author.jobTitle}
                      </p>
                    ) : null}
                    <p className="mt-2 text-sm text-[var(--color-ink-soft)]">
                      {entry.author.bio}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="ci-article-aside hidden lg:block">
            <FactsRail entry={entry} />

            {toc.length > 2 ? (
              <nav aria-labelledby="ci-toc" className="mt-6">
                <h2 id="ci-toc" className="ci-label mb-2 font-sans">
                  {t.meta.inThisPage}
                </h2>
                <ol className="m-0 list-none border-l border-[var(--color-rule)] p-0 text-sm">
                  {toc.map((item) => (
                    <li
                      key={item.id}
                      className={item.level === 3 ? "border-l-0 pl-6" : "pl-3"}
                    >
                      <a href={`#${item.id}`} className="block py-1 no-underline">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
          </div>
        </div>

        {/* 3 Dec 2026 (lot 33B): answer-first pages end on the "keep reading" box and the most-read list; the
            category's cards (on the strike hubs: other regions' school calendars) only made the page longer. */}
        {entry.related.length > 0 && !(answerFirst && onwardInsert) ? (
          <section className="mt-16">
            <div className="ci-section-head">
              <h2>{t.meta.relatedContent}</h2>
            </div>
            <div className="ci-grid">
              {entry.related.slice(0, 4).map((item) => (
                <EntryCard key={item.translationId} entry={item} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        {mostRead.length > 0 ? (
          <section className="mt-16" aria-labelledby="ci-most-read">
            <div className="ci-section-head">
              <h2 id="ci-most-read">{MOST_READ_COPY[locale].heading}</h2>
            </div>
            <ol className="ci-most-read-list">
              {mostRead.map((item) => (
                <li key={item.path}>
                  <Link href={item.path}>{item.title}</Link>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-[var(--color-muted)]">
              <time dateTime={MOST_READ.asOf}>
                {MOST_READ_COPY[locale].asOf(formatDate(new Date(`${MOST_READ.asOf}T12:00:00Z`), locale))}
              </time>
            </p>
          </section>
        ) : null}
      </div>
    </article>
  );
}

/**
 * The answer-first summary: the page's own "at a glance" facts as 3 to 5
 * bullets, the rest collapsed (lib/layout/answer-first.ts), or the lead when
 * the page has no facts block. Text is the stored block's, unchanged.
 */
function SummaryBox({
  summary,
  context,
  locale,
}: {
  summary: AnswerSummary;
  context: BlockContext;
  locale: Locale;
}) {
  if (summary.kind === "lead") {
    return (
      <div className="ci-answer ci-answer-lead">
        <BlockRenderer body={[summary.block]} context={context} />
      </div>
    );
  }
  const item = (fact: (typeof summary.shown)[number], key: number) => {
    const source = fact.sourceId ? context.sources.get(fact.sourceId) : undefined;
    return (
      <li key={key}>
        <strong>{fact.label}:</strong> {renderInline(fact.value)}
        {source?.url ? (
          <a href={source.url} rel="noopener" target="_blank" className="ml-1 text-xs text-[var(--color-muted)]">
            {source.name}
          </a>
        ) : null}
      </li>
    );
  };
  return (
    <section className="ci-answer" aria-labelledby={summary.title ? "ci-answer-title" : undefined}>
      {summary.title ? (
        <h2 id="ci-answer-title" className="ci-answer-title">
          {summary.title}
        </h2>
      ) : null}
      <ul className="ci-answer-list">{summary.shown.map(item)}</ul>
      {summary.more.length > 0 ? (
        <details className="ci-answer-more">
          <summary>{MORE_FACTS_LABEL[locale](summary.more.length)}</summary>
          <ul className="ci-answer-list">{summary.more.map((fact, i) => item(fact, summary.shown.length + i))}</ul>
        </details>
      ) : null}
    </section>
  );
}

/**
 * The title block. Only fields we actually hold are rendered — an empty rail is
 * better than a rail full of dashes.
 */
function FactsRail({ entry }: { entry: EntryDetail }) {
  const locale = entry.locale;
  const t = getMessages(locale);
  const facts: { label: string; value: React.ReactNode }[] = [];

  const p = entry.place;
  if (p) {
    if (p.municipality) facts.push({ label: labelFor("municipality", locale), value: p.municipality });
    if (p.comarca) facts.push({ label: labelFor("comarca", locale), value: p.comarca });
    if (p.latitude !== null && p.longitude !== null) {
      facts.push({
        label: labelFor("coordinates", locale),
        value: `${p.latitude.toFixed(5)}, ${p.longitude.toFixed(5)}`,
      });
    }
    if (p.officialUrl) {
      facts.push({
        label: labelFor("official", locale),
        value: (
          <a href={p.officialUrl} rel="noopener nofollow" target="_blank">
            {new URL(p.officialUrl).hostname.replace(/^www\./, "")}
          </a>
        ),
      });
    }
  }

  const r = entry.route;
  if (r) {
    if (r.distanceMetres)
      facts.push({ label: labelFor("distance", locale), value: formatDistance(r.distanceMetres, locale) });
    if (r.ascentMetres)
      facts.push({ label: labelFor("ascent", locale), value: `${r.ascentMetres} m` });
    if (r.durationMinutes)
      facts.push({ label: labelFor("duration", locale), value: formatDuration(r.durationMinutes, locale) });
    if (r.difficulty)
      facts.push({ label: labelFor("difficulty", locale), value: `${r.difficulty}/5` });
  }

  const e = entry.event;
  if (e) {
    facts.push({
      label: labelFor("starts", locale),
      value: (
        <time dateTime={isoDate(e.startsAt)}>{formatDate(e.startsAt, locale)}</time>
      ),
    });
    if (e.endsAt)
      facts.push({
        label: labelFor("ends", locale),
        value: <time dateTime={isoDate(e.endsAt)}>{formatDate(e.endsAt, locale)}</time>,
      });
    if (e.venueName) facts.push({ label: labelFor("venue", locale), value: e.venueName });
  }

  if (facts.length === 0 && !entry.lastVerifiedAt) return null;

  return (
    <div className="ci-margin-block">
      {facts.length > 0 ? (
        <dl className="ci-facts">
          {facts.map((fact, i) => (
            <div key={i} className="contents">
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {entry.lastVerifiedAt ? (
        <div className={facts.length > 0 ? "mt-4" : undefined}>
          <VerifiedStamp date={entry.lastVerifiedAt} locale={locale} />
        </div>
      ) : null}

      {entry.sources.length > 0 ? (
        <p className="mt-3 text-xs text-[var(--color-muted)]">
          <a href="#ci-sources-heading">{t.meta.sources}</a> ({entry.sources.length})
        </p>
      ) : null}
    </div>
  );
}

type FactKey =
  | "municipality"
  | "comarca"
  | "coordinates"
  | "official"
  | "distance"
  | "ascent"
  | "duration"
  | "difficulty"
  | "starts"
  | "ends"
  | "venue";

const FACT_LABELS: Record<FactKey, Record<Locale, string>> = {
  municipality: { ca: "Municipi", es: "Municipio", en: "Municipality" },
  comarca: { ca: "Comarca", es: "Comarca", en: "Comarca" },
  coordinates: { ca: "Coordenades", es: "Coordenadas", en: "Coordinates" },
  official: { ca: "Font oficial", es: "Fuente oficial", en: "Official source" },
  distance: { ca: "Distància", es: "Distancia", en: "Distance" },
  ascent: { ca: "Desnivell", es: "Desnivel", en: "Ascent" },
  duration: { ca: "Durada", es: "Duración", en: "Duration" },
  difficulty: { ca: "Dificultat", es: "Dificultad", en: "Difficulty" },
  starts: { ca: "Comença", es: "Empieza", en: "Starts" },
  ends: { ca: "Acaba", es: "Termina", en: "Ends" },
  venue: { ca: "Lloc", es: "Lugar", en: "Venue" },
};

function labelFor(key: FactKey, locale: Locale): string {
  return FACT_LABELS[key][locale];
}

function sectionForType(type: EntryDetail["type"]): SectionKey {
  switch (type) {
    case "news":
      return "news";
    case "destination":
    case "place":
      return "destinations";
    case "event":
      return "events";
    case "route":
      return "routes";
    default:
      return "guides";
  }
}

/**
 * Which hub this entry actually appears on.
 *
 * The hubs list by category as well as by type: an article filed under
 * `villages` is listed on /destinacions/, not on /guies/. The category line
 * under the title used to be built from the type alone, so every one of those
 * articles pointed the reader - and Google - at the guides hub instead of the
 * one it is really on. The destinations and events hubs ended up with three
 * articles each and not a single link in any page's content.
 *
 * The category row already carries the section it was seeded with, so this
 * only has to trust it, and fall back to the type when a category is missing
 * or names a section that no longer exists.
 */
function sectionFor(entry: EntryDetail): SectionKey {
  const section = entry.category?.section;
  if (section && (SECTION_KEYS as readonly string[]).includes(section)) {
    return section as SectionKey;
  }
  return sectionForType(entry.type);
}

export { sectionFor, sectionForType };
