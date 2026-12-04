import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { EmptyState } from "@/components/EmptyState";
import { EntryCard } from "@/components/EntryCard";
import { resolveDateWindows } from "@/lib/content/date-window";
import { resolveElectionPhased } from "@/lib/content/election-phased";
import { SHORTCUTS_HEADING, hubShortcuts } from "@/lib/content/hub-shortcuts";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { AuthorProfile } from "@/components/pages/AuthorProfile";
import { EntryArticle } from "@/components/pages/EntryArticle";
import { TopicPhoto } from "@/components/TopicPhoto";
import {
  SITE_AUTHOR_SLUG,
  SITE_AUTHOR_SUMMARY,
  siteAuthor,
  siteAuthorPath,
  withByline,
} from "@/lib/content/author";
import { OWNER } from "@/lib/content/pages/institutional";
import {
  allIndexablePaths,
  findRedirect,
  getAuthorBySlug,
  getMediaByIds,
  hrefFor,
  listAuthors,
  listBySection,
  listFeedEntries,
  mediaIdsInBody,
  relatedIdsInBody,
  resolvePath,
  summariesByEntryIds,
} from "@/lib/content/repository";
import { liveEntryDescription, liveEntryTitle } from "@/lib/content/live-title";
import type { EntryDetail, MediaView, SourceView } from "@/lib/content/types";
import { getMessages } from "@/lib/i18n";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import {
  SECTION_KEYS,
  type SectionKey,
  legalFromSegment,
  sectionFromSegment,
  sectionPath,
} from "@/lib/i18n/routes";
import {
  articleSchema,
  breadcrumbSchema,
  eventSchema,
  faqSchema,
  graph,
  placeSchema,
  siteAuthorProfileSchema,
} from "@/lib/seo/jsonld";
import { articleDates } from "@/lib/seo/article-dates";
import { cropsForUrl } from "@/lib/seo/discover-images";
import { buildMetadata } from "@/lib/seo/metadata";
import { NEWS_INDEX_SCAN, newsIndexIndexable, newsIndexTranslations } from "@/lib/seo/news-section";
import { isProduction } from "@/lib/site";
import { isRedirectSource, redirectTarget } from "@/lib/seo/redirected";

/**
 * The single public resolver.
 *
 * Every URL under `/{locale}/` that is not the home page or internal search
 * lands here and is dispatched in a fixed order:
 *
 *   1. a section hub          `/ca/destinacions/`
 *   2. the author index       `/ca/autors/`
 *   3. an author profile      `/ca/autors/nom-cognom/`
 *   4. the topic index        `/ca/temes/`
 *   5. a content page         anything matching `entry_translations.path`
 *   6. an editor-managed redirect
 *   7. a real 404
 *
 * Keeping resolution in one place is what makes fully localised slugs possible
 * (`/ca/montserrat/com-arribar-hi/` and `/en/montserrat/how-to-get-there/` are
 * the same entry) without a folder per URL shape.
 */

/**
 * Content is regenerated at most once a day, and on demand on publish.
 *
 * It was every 5 minutes, which re-rendered ~700 URLs up to 288 times a day
 * each as crawlers came through and took the project to 90% of Vercel's
 * free ISR-write allowance in October 2026. Published content does not need
 * it: the publish route revalidates the paths it writes. The few pages whose
 * answer depends on today's date (holiday today, school calendar, clock
 * change, weekend agenda, reservoirs) are revalidated just after midnight by
 * the daily cron — see `api/cron/publish-scheduled` and `DAY_DEPENDENT_BLOCKS`.
 */
export const revalidate = 86400;
export const dynamicParams = true;

const SECTIONS_WITH_HUBS: SectionKey[] = [
  "news",
  "guides",
  "destinations",
  "events",
  "routes",
];

export async function generateStaticParams() {
  // Hubs and the author index always exist, so they are prerendered for every
  // locale even on a build with no database attached.
  const systemParams = LOCALES.flatMap((locale) => [
    ...SECTIONS_WITH_HUBS.map((key) => ({
      locale,
      slug: sectionPath(key, locale).split("/").filter(Boolean).slice(1),
    })),
    { locale, slug: sectionPath("authors", locale).split("/").filter(Boolean).slice(1) },
    // The founder's author page, where every byline links (lib/content/author.ts).
    { locale, slug: siteAuthorPath(locale).split("/").filter(Boolean).slice(1) },
    { locale, slug: sectionPath("topics", locale).split("/").filter(Boolean).slice(1) },
  ]);

  // 28 Nov 2026: never prerender a URL next.config.ts redirects (the strike event pages merged into their hubs).
  const contentParams = (await allIndexablePaths()).filter((row) => !isRedirectSource(`/${row.locale}/${row.path}/`)).map((row) => ({
    locale: row.locale,
    slug: row.path.split("/").filter(Boolean),
  }));

  return [...systemParams, ...contentParams];
}

type Resolution =
  | { kind: "hub"; section: SectionKey }
  | { kind: "authors" }
  | { kind: "author"; slug: string }
  | { kind: "topics" }
  | { kind: "entry"; entry: EntryDetail }
  | { kind: "none" };

async function resolve(locale: Locale, slug: string[]): Promise<Resolution> {
  const [first, second, ...rest] = slug;
  const section = sectionFromSegment(locale, first);

  if (section && slug.length === 1) {
    if (SECTIONS_WITH_HUBS.includes(section)) return { kind: "hub", section };
    if (section === "authors") return { kind: "authors" };
    if (section === "topics") return { kind: "topics" };
  }

  if (section === "authors" && second && rest.length === 0) {
    return { kind: "author", slug: second };
  }

  // `legal` is not special-cased: every legal page is a `page` entry whose
  // path is the localised legal path, so it resolves through the database like
  // any other content and can be edited in the CMS.
  const path = slug.join("/");
  const entry = await resolvePath(locale, path);
  // Guides and articles carry the founder's byline unless the CMS names an
  // author: the page, its metadata and its Article markup all read it here.
  if (entry && !(entry.isDemo && isProduction())) return { kind: "entry", entry: withByline(entry) };

  return { kind: "none" };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string[] }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const t = getMessages(locale);
  const resolution = await resolve(locale, slug);

  switch (resolution.kind) {
    case "hub": {
      const key = resolution.section;
      const hub = t.hubMeta[key as keyof typeof t.hubMeta];
      // The news index is decided per language (4 Dec 2026, lot 46C): /ca/actualitat/ and /es/actualidad/
      // named the noindex /en/news/ as their English alternate and x-default. Only the indexable editions
      // stand in the cluster (newsIndexTranslations).
      const newsIndexable =
        key === "news"
          ? (Object.fromEntries(
              await Promise.all(
                LOCALES.map(async (l) => [l, newsIndexIndexable(await listBySection(l, key, { limit: NEWS_INDEX_SCAN }))] as const),
              ),
            ) as Record<Locale, boolean>)
          : null;
      const allTranslations = Object.fromEntries(
        LOCALES.map((l) => [l, sectionPath(key, l)]),
      ) as Partial<Record<Locale, string>>;
      return buildMetadata({
        locale,
        path: sectionPath(key, locale),
        title: hub?.title ?? t.nav[key],
        description: hub?.description,
        translations: newsIndexable ? newsIndexTranslations(allTranslations, newsIndexable) : allTranslations,
        // An empty section index is a thin page (routes). The news index (plan 15.2, 1 Dec 2026) is open to
        // Google only from NEWS_INDEX_MIN_PIECES dated, signed pieces with literal headlines, and keeps its
        // links followed below that (lib/seo/news-section.ts).
        ...(newsIndexable
          ? {
              noindex: !newsIndexable[locale],
              noindexFollow: true,
            }
          : { noindex: (await listBySection(locale, key, { limit: 1 })).length === 0 }),
      });
    }

    case "authors":
      return buildMetadata({
        locale,
        path: sectionPath("authors", locale),
        // 27 Nov 2026: a description and og:description like the other hubs (messages hubMeta.authors).
        title: t.hubMeta.authors.title,
        description: t.hubMeta.authors.description,
        // With only the founder listed, the index is a thin copy of his own
        // (indexable) page; keep it out until the CMS publishes an author.
        noindex: (await listAuthors(locale)).length === 0,
        translations: Object.fromEntries(
          LOCALES.map((l) => [l, sectionPath("authors", l)]),
        ) as Partial<Record<Locale, string>>,
      });

    case "topics":
      return buildMetadata({
        locale,
        path: sectionPath("topics", locale),
        title: t.nav.topics,
        // The topic index has no listing yet (it renders an empty state).
        noindex: true,
        translations: Object.fromEntries(
          LOCALES.map((l) => [l, sectionPath("topics", l)]),
        ) as Partial<Record<Locale, string>>,
      });

    case "author": {
      if (resolution.slug === SITE_AUTHOR_SLUG) {
        return buildMetadata({
          locale,
          path: siteAuthorPath(locale),
          title: OWNER.name,
          description: SITE_AUTHOR_SUMMARY[locale],
          translations: Object.fromEntries(LOCALES.map((l) => [l, siteAuthorPath(l)])) as Partial<Record<Locale, string>>,
        });
      }
      const found = await getAuthorBySlug(locale, resolution.slug);
      if (!found) return { robots: { index: false, follow: false } };
      return buildMetadata({
        locale,
        path: `${sectionPath("authors", locale)}${found.author.slug}/`,
        title: found.author.name,
        description: found.author.bio,
        image: found.author.avatar
          ? { url: found.author.avatar.url, alt: found.author.name }
          : null,
      });
    }

    case "entry": {
      const entry = resolution.entry;
      const image = entry.og ?? entry.hero;
      // A licensed photograph is shared as its 16:9 crop (the Article markup
      // lists all three ratios): the shape Discover and link previews use.
      const wide = image ? cropsForUrl(image.url).find((crop) => crop.ratio === "16x9") : undefined;
      return buildMetadata({
        locale,
        path: entry.href,
        // A live figure in the title where the page has one (reservoirs,
        // weekend dates, the school calendar's next break).
        title: (await liveEntryTitle(entry.body, locale, entry.key)) ?? entry.seoTitle ?? entry.title,
        description: liveEntryDescription(entry.body, locale, entry.key) ?? entry.seoDescription ?? entry.excerpt,
        translations: entry.translations,
        canonicalOverride: entry.canonicalUrl,
        // Demo fixtures and drafts are never indexable, wherever they render.
        noindex: entry.noindex || entry.isDemo || entry.status !== "published",
        // Guides and features are articles too; only places and plain pages
        // are "website" (og:type was "website" on 126 article pages).
        type: entry.type === "page" || entry.type === "destination" || entry.type === "place" ? "website" : "article",
        // The same values as the Article markup and the dates on the page.
        publishedTime: articleDates(entry).publishedIso,
        modifiedTime: articleDates(entry).modifiedIso,
        authors: entry.author ? [entry.author.name] : undefined,
        authorLink: entry.author
          ? { name: entry.author.name, path: `${sectionPath("authors", locale)}${entry.author.slug}/` }
          : null,
        image: wide
          ? { url: wide.url, width: wide.width, height: wide.height, alt: image?.alt || entry.title }
          : image
            ? {
                url: image.url,
                width: image.width,
                height: image.height,
                alt: image.alt || entry.title,
              }
            : null,
      });
    }

    default:
      return { robots: { index: false, follow: false } };
  }
}

export default async function CatchAllPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string[] }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  // 28 Nov 2026: next.config.ts answers these first; should a request ever reach the route
  // (a cached prerender, a database row still published), it redirects the same way.
  const merged = redirectTarget(`/${locale}/${slug.join("/")}/`);
  if (merged) permanentRedirect(merged);
  const t = getMessages(locale);
  const resolution = await resolve(locale, slug);

  if (resolution.kind === "none") {
    // Nothing matched. Before answering 404, check the editor-managed redirect
    // table: a slug that changed after publication must not break its links.
    const match = await findRedirect(`/${locale}/${slug.join("/")}/`);
    if (match?.kind === "permanent" && match.toPath) permanentRedirect(match.toPath);
    if (match?.kind === "temporary" && match.toPath) redirect(match.toPath);
    notFound();
  }

  const header = (
    <SiteHeader
      locale={locale}
      translations={translationsFor(resolution, locale)}
      activeSection={activeSection(resolution, locale)}
    />
  );

  if (resolution.kind === "hub") {
    const key = resolution.section;
    // Every entry, not the newest 24: with a cap, eight pages per language
    // (the work calendar among them) had no link from any hub or the home
    // page, and Google left the English ones "discovered, not indexed".
    const items = await listBySection(locale, key, { limit: 500 });
    const shortcuts = hubShortcuts(key, locale);
    const crumbs: Crumb[] = [
      { label: t.common.home, href: `/${locale}/` },
      { label: t.nav[key], href: sectionPath(key, locale) },
    ];

    return (
      <>
        {header}
        <main id="main" className="ci-shell py-10">
          <Breadcrumbs items={crumbs} locale={locale} />
          <h1>{t.nav[key]}</h1>
          {t.hubMeta[key as keyof typeof t.hubMeta]?.description ? (
            <p className="ci-hub-lead">{t.hubMeta[key as keyof typeof t.hubMeta]?.description}</p>
          ) : null}

          {shortcuts.length > 0 ? (
            <nav className="ci-hub-shortcuts" aria-labelledby="hub-shortcuts-heading">
              <h2 id="hub-shortcuts-heading" className="ci-hub-shortcuts-title">
                {SHORTCUTS_HEADING[locale]}
              </h2>
              <ul>
                {shortcuts.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="mt-8">
            {items.length > 0 ? (
              <div className="ci-grid ci-grid--hub">
                {items.map((item, index) => (
                  <EntryCard
                    key={item.translationId}
                    entry={item}
                    locale={locale}
                    priority={index === 0}
                    headingLevel={2}
                    phoneThumb
                  />
                ))}
              </div>
            ) : (
              <EmptyState locale={locale} />
            )}
          </div>
          {/* The news hub's photograph, the one its og:image crops (lib/seo/topic-photos.ts); none on the other hubs. */}
          <TopicPhoto path={sectionPath(key, locale)} locale={locale} />
        </main>
        <JsonLd json={graph([breadcrumbSchema(crumbs)])} />
        <SiteFooter locale={locale} />
      </>
    );
  }

  if (resolution.kind === "authors") {
    // The founder first (code, lib/content/author.ts), then any CMS author.
    const authors = [
      siteAuthor(locale),
      ...(await listAuthors(locale)).filter((author) => author.slug !== SITE_AUTHOR_SLUG),
    ];
    const crumbs: Crumb[] = [
      { label: t.common.home, href: `/${locale}/` },
      { label: t.nav.authors, href: sectionPath("authors", locale) },
    ];

    return (
      <>
        {header}
        <main id="main" className="ci-shell py-10">
          <Breadcrumbs items={crumbs} locale={locale} />
          <h1>{t.nav.authors}</h1>

          {authors.length > 0 ? (
            <ul className="ci-grid mt-8 list-none p-0">
              {authors.map((author) => (
                <li key={author.id}>
                  <h2 className="ci-card-title">
                    <Link href={`${sectionPath("authors", locale)}${author.slug}/`}>
                      {author.name}
                    </Link>
                  </h2>
                  {author.jobTitle ? (
                    <p className="text-sm text-[var(--color-muted)]">{author.jobTitle}</p>
                  ) : null}
                  {author.bio ? <p className="mt-2 text-sm">{author.bio}</p> : null}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8">
              <EmptyState locale={locale} />
            </div>
          )}
        </main>
        <JsonLd json={graph([breadcrumbSchema(crumbs)])} />
        <SiteFooter locale={locale} />
      </>
    );
  }

  if (resolution.kind === "topics") {
    const crumbs: Crumb[] = [
      { label: t.common.home, href: `/${locale}/` },
      { label: t.nav.topics, href: sectionPath("topics", locale) },
    ];
    return (
      <>
        {header}
        <main id="main" className="ci-shell py-10">
          <Breadcrumbs items={crumbs} locale={locale} />
          <h1>{t.nav.topics}</h1>
          <div className="mt-8">
            <EmptyState locale={locale} />
          </div>
        </main>
        <SiteFooter locale={locale} />
      </>
    );
  }

  if (resolution.kind === "author" && resolution.slug === SITE_AUTHOR_SLUG) {
    const crumbs: Crumb[] = [
      { label: t.common.home, href: `/${locale}/` },
      { label: t.nav.authors, href: sectionPath("authors", locale) },
      { label: OWNER.name, href: siteAuthorPath(locale) },
    ];
    // Every guide and article carries his byline: the twelve most recently
    // updated. Soft read: the text above stands without the list.
    const latest = await listFeedEntries(locale, { limit: 12 });
    return (
      <>
        {header}
        <AuthorProfile locale={locale} crumbs={crumbs} latest={latest} />
        <JsonLd json={graph([breadcrumbSchema(crumbs), siteAuthorProfileSchema(locale)])} />
        <SiteFooter locale={locale} />
      </>
    );
  }

  if (resolution.kind === "author") {
    const found = await getAuthorBySlug(locale, resolution.slug);
    if (!found) notFound();
    const crumbs: Crumb[] = [
      { label: t.common.home, href: `/${locale}/` },
      { label: t.nav.authors, href: sectionPath("authors", locale) },
      {
        label: found.author.name,
        href: `${sectionPath("authors", locale)}${found.author.slug}/`,
      },
    ];

    return (
      <>
        {header}
        <main id="main" className="ci-shell py-10">
          <Breadcrumbs items={crumbs} locale={locale} />
          <h1>{found.author.name}</h1>
          {found.author.jobTitle ? (
            <p className="ci-label mt-2">{found.author.jobTitle}</p>
          ) : null}
          {found.author.bio ? (
            <p className="ci-measure mt-4 text-lg text-[var(--color-ink-soft)]">
              {found.author.bio}
            </p>
          ) : null}
          {found.author.expertise ? (
            <p className="ci-measure mt-3 text-sm text-[var(--color-muted)]">
              {found.author.expertise}
            </p>
          ) : null}

          {found.entries.length > 0 ? (
            <div className="ci-grid mt-10">
              {found.entries.map((item) => (
                <EntryCard
                  key={item.translationId}
                  entry={item}
                  locale={locale}
                  headingLevel={2}
                />
              ))}
            </div>
          ) : null}
        </main>
        <JsonLd
          json={graph([
            breadcrumbSchema(crumbs),
            {
              "@type": "Person",
              name: found.author.name,
              ...(found.author.jobTitle ? { jobTitle: found.author.jobTitle } : {}),
              ...(found.author.bio ? { description: found.author.bio } : {}),
              ...(Object.values(found.author.links).length > 0
                ? { sameAs: Object.values(found.author.links) }
                : {}),
            },
          ])}
        />
        <SiteFooter locale={locale} />
      </>
    );
  }

  // ---- A content page -------------------------------------------------------
  // An `electionPhased` stretch of a 29N guide reads as of the render time; resolved here, before the
  // table of contents and the FAQ structured data are built from the body (content/election-phased.ts).
  // A `dateWindow` stretch (the lottery guide's draw-day section) likewise (content/date-window.ts).
  const entry = { ...resolution.entry, body: resolveDateWindows(resolveElectionPhased(resolution.entry.body)) };

  const [mediaMap, relatedMap] = await Promise.all([
    getMediaByIds(mediaIdsInBody(entry.body), locale),
    summariesByEntryIds(locale, relatedIdsInBody(entry.body)).then(
      (items) => new Map(items.map((i) => [i.entryId, i])),
    ),
  ]);

  const sourceMap = new Map<string, SourceView>(entry.sources.map((s) => [s.id, s]));
  const heroAndOg: [string, MediaView][] = [];
  if (entry.hero) heroAndOg.push([entry.hero.id, entry.hero]);
  for (const [id, value] of heroAndOg) mediaMap.set(id, value);

  // Home > section hub > page. Articles without an editorial trail used to
  // skip the section, so neither the breadcrumb nor its JSON-LD linked the hub.
  const sectionCrumb = (() => {
    if (entry.breadcrumbs.length > 0) return [];
    const section = sectionFromSegment(locale, entry.path.split("/")[0]);
    return section && SECTION_KEYS.includes(section) && section !== "legal"
      ? [{ label: t.nav[section], href: sectionPath(section, locale) }]
      : [];
  })();
  const crumbs: Crumb[] = [
    { label: t.common.home, href: `/${locale}/` },
    ...entry.breadcrumbs,
    ...sectionCrumb,
    { label: entry.title, href: entry.href },
  ];

  const structured = graph([
    breadcrumbSchema(crumbs),
    entry.type === "event" ? eventSchema(entry) : null,
    entry.type === "destination" || entry.type === "place" ? placeSchema(entry) : null,
    entry.type === "page" ? null : articleSchema(entry),
    faqSchema(entry.body),
  ]);

  return (
    <>
      {header}
      <main id="main">
        {entry.isDemo ? (
          <div className="ci-shell pt-4">
            <p className="ci-demo-banner">
              Demo fixture. Not real content, never served in production.
            </p>
          </div>
        ) : null}

        <EntryArticle
          entry={entry}
          crumbs={crumbs}
          context={{ locale, media: mediaMap, related: relatedMap, sources: sourceMap, translations: entry.translations }}
        />
      </main>
      <JsonLd json={structured} />
      <SiteFooter locale={locale} />
    </>
  );
}

function translationsFor(
  resolution: Resolution,
  locale: Locale,
): Partial<Record<Locale, string>> {
  switch (resolution.kind) {
    case "entry":
      return resolution.entry.translations;
    case "hub":
      return Object.fromEntries(
        LOCALES.map((l) => [l, sectionPath(resolution.section, l)]),
      ) as Partial<Record<Locale, string>>;
    case "author":
      if (resolution.slug === SITE_AUTHOR_SLUG) {
        return Object.fromEntries(LOCALES.map((l) => [l, siteAuthorPath(l)])) as Partial<Record<Locale, string>>;
      }
      return Object.fromEntries(
        LOCALES.map((l) => [l, sectionPath("authors", l)]),
      ) as Partial<Record<Locale, string>>;
    case "authors":
      return Object.fromEntries(
        LOCALES.map((l) => [l, sectionPath("authors", l)]),
      ) as Partial<Record<Locale, string>>;
    case "topics":
      return Object.fromEntries(
        LOCALES.map((l) => [l, sectionPath("topics", l)]),
      ) as Partial<Record<Locale, string>>;
    default:
      return { [locale]: `/${locale}/` };
  }
}

function activeSection(resolution: Resolution, locale: Locale): SectionKey | null {
  if (resolution.kind === "hub") return resolution.section;
  if (resolution.kind === "authors" || resolution.kind === "author") return "authors";
  if (resolution.kind === "topics") return "topics";
  if (resolution.kind === "entry") {
    const first = resolution.entry.path.split("/")[0];
    const section = sectionFromSegment(locale, first);
    if (section && SECTION_KEYS.includes(section)) return section;
    if (legalFromSegment(locale, resolution.entry.path.split("/")[1])) return "legal";
  }
  return null;
}

export { hrefFor };
