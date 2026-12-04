import { SITE, absoluteUrl } from "@/lib/site";
import { HTML_LANG, type Locale } from "@/lib/i18n/config";
import { sectionPath } from "@/lib/i18n/routes";
import type { Block } from "@/lib/content/blocks";
import { plainInline } from "@/lib/content/inline-text";
import type { AuthorView, EntryDetail } from "@/lib/content/types";
import { OWNER } from "@/lib/content/pages/institutional";
import {
  SITE_AUTHOR_PROFILES,
  SITE_AUTHOR_ROLE,
  SITE_AUTHOR_SLUG,
  SITE_AUTHOR_SUMMARY,
  bylineAuthor,
  isSiteAuthor,
  siteAuthorPath,
} from "@/lib/content/author";
import { cropsForUrl, licenceUrl, manifestImage } from "@/lib/seo/discover-images";
import { articleDates } from "@/lib/seo/article-dates";
import { isNewsArticle } from "@/lib/seo/news-cycle";

/**
 * Structured data.
 *
 * Everything here is derived from data we actually hold. We never emit a
 * property we cannot back with a real value, and we never emit Article markup
 * for a page that is not an article. Fabricated structured data is a manual
 * action risk, not a ranking trick.
 */

type Json = Record<string, unknown>;

export const ORGANIZATION_ID = `${SITE.productionOrigin}/#organization`;
export const WEBSITE_ID = `${SITE.productionOrigin}/#website`;
/** One id for the founder wherever he appears: Organization, Article author, author page. */
export const SITE_AUTHOR_NODE_ID = `${SITE.productionOrigin}/#${SITE_AUTHOR_SLUG}`;
/**
 * One id for a Catalan municipality wherever a page describes it: the
 * holiday and election pages' Dataset `spatialCoverage`, the Christmas fair
 * pages' Event `location` (18 Nov 2026, town hubs: lib/engagement/town-hub.ts).
 * Keyed by the INE code (five digits), which the three families share; the
 * node carries only what each page already said (name, address), never
 * coordinates or a population.
 */
export function townPlaceId(ine: string): string {
  return `${SITE.productionOrigin}/#municipality-${ine}`;
}

export function organizationSchema(locale: Locale = "ca"): Json {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE.name,
    alternateName: BRAND_ALTERNATE_NAMES,
    url: `${SITE.productionOrigin}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE.productionOrigin}/logo.png`,
      width: 512,
      height: 512,
    },
    ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
    // The publication's own profiles only (site.ts): the WhatsApp channel.
    ...(SITE.sameAs.length > 0 ? { sameAs: [...SITE.sameAs] } : {}),
    founder: sitePersonNode(locale),
  };
}

/**
 * The founder as a Person: his author page on this site as `url`, the about
 * page's three links (portfolio, GitHub, LinkedIn) as `sameAs`.
 */
export function sitePersonNode(locale: Locale): Json {
  return {
    "@type": "Person",
    "@id": SITE_AUTHOR_NODE_ID,
    name: OWNER.name,
    url: absoluteUrl(siteAuthorPath(locale)),
    jobTitle: SITE_AUTHOR_ROLE[locale],
    sameAs: [...SITE_AUTHOR_PROFILES],
  };
}

/** A piece's author: the founder's node, or a CMS author with their own page. */
export function personNode(author: AuthorView, locale: Locale): Json {
  if (isSiteAuthor(author)) return sitePersonNode(locale);
  const links = Object.values(author.links).filter(Boolean);
  return {
    "@type": "Person",
    name: author.name,
    url: absoluteUrl(`${sectionPath("authors", locale)}${author.slug}/`),
    ...(author.jobTitle ? { jobTitle: author.jobTitle } : {}),
    ...(links.length > 0 ? { sameAs: links } : {}),
  };
}

/**
 * A code-built data page (holidays, calculators, live data) as the WebPage its
 * byline signs (components/PageByline.tsx): the founder as `author`, and as
 * `reviewedBy` with `lastReviewed` only when the page tracks the day its
 * official data or rules were read or checked (that day, as the page prints
 * it). `primaryImageOfPage` points at the page's photograph node (`#photo`,
 * place-photos.ts) when it has one.
 */
export function authoredPageNode(input: { path: string; name: string; locale: Locale; reviewedOn?: string | null; photo?: boolean }): Json {
  const url = absoluteUrl(input.path);
  const person = sitePersonNode(input.locale);
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: input.name,
    inLanguage: HTML_LANG[input.locale],
    isPartOf: { "@id": WEBSITE_ID },
    author: person,
    ...(input.reviewedOn ? { reviewedBy: person, lastReviewed: input.reviewedOn } : {}),
    ...(input.photo ? { primaryImageOfPage: { "@id": `${url}#photo` } } : {}),
  };
}

/**
 * The author page (`/ca/autors/marti-aguilera/`): Google's ProfilePage, whose
 * main entity is the same Person the articles name as author. No dates: the
 * page has no publication date of its own to state.
 */
export function siteAuthorProfileSchema(locale: Locale): Json {
  const url = absoluteUrl(siteAuthorPath(locale));
  return {
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    name: OWNER.name,
    inLanguage: HTML_LANG[locale],
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      ...sitePersonNode(locale),
      description: SITE_AUTHOR_SUMMARY[locale],
      worksFor: publisherNode(locale),
    },
  };
}

/**
 * "catalunya info" (two words) is how people search for the site, and the
 * brand ranked only 6.6 for it: nothing told Google the two spellings are the
 * same entity. No SearchAction: Google retired the sitelinks search box, and
 * the target was a URL robots.txt blocks.
 */
const BRAND_ALTERNATE_NAMES = ["Catalunya Info", "catalunyainfo.com"];

export function websiteSchema(locale: Locale): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE.productionOrigin}/`,
    name: SITE.name,
    alternateName: BRAND_ALTERNATE_NAMES,
    inLanguage: HTML_LANG[locale],
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function breadcrumbSchema(items: { label: string; href: string }[]): Json | null {
  if (items.length === 0) return null;
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href),
    })),
  };
}

/**
 * A calculator page's tool, as the 22 calculators that had one already wrote it inline (net salary, paid leave,
 * IPREM…): a free WebApplication published by the site, named as the page's H1, described as its meta
 * description. Since 19 Nov 2026 the templates that had only a BreadcrumbList (SMI, Letras, working days,
 * pensions 2027, the three employment calculators, rent update, ITV, mortgage, home-purchase taxes) use it too.
 * No rating, no review: we hold none.
 */
export function calculatorAppSchema(input: { name: string; path: string; description: string; locale: Locale; category: "FinanceApplication" | "UtilitiesApplication" | "BusinessApplication" }): Json {
  return {
    "@type": "WebApplication",
    name: input.name,
    url: absoluteUrl(input.path),
    applicationCategory: input.category,
    operatingSystem: "Any",
    inLanguage: input.locale,
    isAccessibleForFree: true,
    publisher: { "@id": ORGANIZATION_ID },
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    description: input.description,
  };
}

function imageObject(entry: EntryDetail): Json | undefined {
  const hero = entry.og ?? entry.hero;
  if (!hero) return undefined;
  return {
    "@type": "ImageObject",
    url: hero.url.startsWith("http") ? hero.url : absoluteUrl(hero.url),
    ...(hero.width ? { width: hero.width } : {}),
    ...(hero.height ? { height: hero.height } : {}),
    ...(hero.credit ? { creditText: hero.credit } : {}),
  };
}

function citations(entry: EntryDetail): Json[] | undefined {
  const withUrls = entry.sources.filter((s) => s.url);
  if (withUrls.length === 0) return undefined;
  return withUrls.map((s) => ({
    "@type": "CreativeWork",
    name: s.name,
    url: s.url,
    ...(s.publisher ? { publisher: { "@type": "Organization", name: s.publisher } } : {}),
  }));
}

/**
 * The Article's images. A licensed manifest photograph is declared as its
 * crops (16:9, 4:3, 1:1, each at least 1,200 px wide; discover-images.ts) with
 * its credit, licence deed and Commons page; anything else (an AI
 * illustration, a CMS upload) keeps the one ImageObject it had.
 */
export function articleImage(entry: EntryDetail): Json | Json[] | undefined {
  const hero = entry.og ?? entry.hero;
  if (!hero) return undefined;
  const crops = cropsForUrl(hero.url);
  const source = manifestImage(hero.url);
  if (crops.length === 0 || !source) return imageObject(entry);
  const licence = licenceUrl(source.license);
  return crops.map((crop) => ({
    "@type": "ImageObject",
    url: absoluteUrl(crop.url),
    width: crop.width,
    height: crop.height,
    ...(source.credit ? { creditText: source.credit } : {}),
    // Google image metadata (optional fields Search Console flags when missing):
    // the author as creator, and a copyright line built from the same credit and licence.
    ...(source.credit ? { creator: { "@type": "Person", name: source.credit } } : {}),
    ...(source.credit ? { copyrightNotice: source.license ? `${source.credit}, ${source.license}` : source.credit } : {}),
    ...(licence ? { license: licence } : {}),
    ...(source.creditUrl ? { acquireLicensePage: source.creditUrl } : {}),
  }));
}

/**
 * The publisher, as the Organization the layout declares (same `@id`, same
 * properties): a second, shorter node under that `@id` contradicted it on
 * every article (`url` with and without the slash).
 */
function publisherNode(locale: Locale): Json {
  return organizationSchema(locale);
}

/**
 * NewsArticle for `news` entries and the guides that report a dated event
 * (news-cycle.ts), Article for every other guide and long-form piece.
 *
 * Dates are the ones the page shows (lib/seo/article-dates.ts): datePublished
 * is the publication, dateModified the last change of the page's verified
 * content (the publishers move `updated_at` only then, never on a re-send),
 * never earlier than the publication, and with a time only when the time is
 * real.
 */
export function articleSchema(entry: EntryDetail): Json {
  const author = bylineAuthor(entry);
  const image = articleImage(entry);
  const dates = articleDates(entry);
  const news = isNewsArticle(entry);
  return {
    "@type": news ? "NewsArticle" : "Article",
    "@id": `${absoluteUrl(entry.href)}#article`,
    headline: entry.title,
    ...(entry.excerpt ? { description: entry.excerpt } : {}),
    inLanguage: HTML_LANG[entry.locale],
    // 4 Dec 2026 (lot 46C, Discover audit): a news piece names its section, the category the page prints
    // above the H1 ("Serveis públics"), as Google News' article-page practices list it.
    ...(news && entry.category?.name ? { articleSection: entry.category.name } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(entry.href) },
    // The instants the page shows (article-dates.ts): a full time only when
    // it is real, else the day the facts were verified.
    ...(dates.publishedIso ? { datePublished: dates.publishedIso } : {}),
    dateModified: dates.modifiedIso,
    // No paywall anywhere on the site. Google News, "Best practices for your
    // article pages": "Boolean flag to indicate no charge versus paywalled content."
    isAccessibleForFree: true,
    // Inline rather than a bare @id: the Organization lives in another
    // script block, and a reference that does not resolve leaves Article
    // without a publisher for parsers that read one graph at a time.
    publisher: publisherNode(entry.locale),
    // The byline the page shows (lib/content/author.ts). Only a piece with
    // no byline at all falls back to the Organization.
    author: author ? personNode(author, entry.locale) : publisherNode(entry.locale),
    ...(image ? { image } : {}),
    ...(citations(entry) ? { citation: citations(entry) } : {}),
    ...(entry.tags.length > 0 ? { keywords: entry.tags.map((t) => t.name).join(", ") } : {}),
  };
}

export function placeSchema(entry: EntryDetail): Json | null {
  if (!entry.place) return null;
  const p = entry.place;
  return {
    "@type": p.kind === "museum" ? "Museum" : p.kind === "beach" ? "Beach" : "TouristAttraction",
    "@id": `${absoluteUrl(entry.href)}#place`,
    name: entry.title,
    ...(entry.excerpt ? { description: entry.excerpt } : {}),
    ...(p.latitude !== null && p.longitude !== null
      ? { geo: { "@type": "GeoCoordinates", latitude: p.latitude, longitude: p.longitude } }
      : {}),
    ...(p.streetAddress || p.municipality
      ? {
          address: {
            "@type": "PostalAddress",
            ...(p.streetAddress ? { streetAddress: p.streetAddress } : {}),
            ...(p.municipality ? { addressLocality: p.municipality } : {}),
            ...(p.postalCode ? { postalCode: p.postalCode } : {}),
            addressRegion: "Catalunya",
            addressCountry: "ES",
          },
        }
      : {}),
    ...(p.officialUrl ? { sameAs: p.officialUrl } : {}),
    ...(p.openingHours.length > 0 ? { openingHoursSpecification: p.openingHours } : {}),
    ...(imageObject(entry) ? { image: imageObject(entry) } : {}),
  };
}

export function eventSchema(entry: EntryDetail): Json | null {
  if (!entry.event) return null;
  const e = entry.event;
  // Google requires `location` on Event; without a venue there is none to
  // state, and an Event missing it is an error in Search Console.
  if (!e.venueName) return null;
  return {
    "@type": "Event",
    "@id": `${absoluteUrl(entry.href)}#event`,
    name: entry.title,
    ...(entry.excerpt ? { description: entry.excerpt } : {}),
    startDate: e.startsAt.toISOString(),
    ...(e.endsAt ? { endDate: e.endsAt.toISOString() } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.venueName,
      address: {
        "@type": "PostalAddress",
        addressRegion: "Catalunya",
        addressCountry: "ES",
      },
    },
    ...(e.organiser ? { organizer: { "@type": "Organization", name: e.organiser } } : {}),
    ...(e.ticketUrl || e.isFree
      ? {
          offers: {
            "@type": "Offer",
            ...(e.ticketUrl ? { url: e.ticketUrl } : {}),
            ...(e.isFree ? { price: 0, priceCurrency: "EUR" } : {}),
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
    ...(imageObject(entry) ? { image: imageObject(entry) } : {}),
  };
}

/**
 * Emitted only when the body actually contains a FAQ block. A page has one
 * FAQPage: when the body shows several FAQ blocks, their questions are
 * merged into it, so every question the page prints is in the markup.
 */
export function faqSchema(body: Block[]): Json | null {
  const items = body.flatMap((b) => (b.type === "faq" ? b.items : []));
  if (items.length === 0) return null;
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      // The text the page shows for the answer (inline-text.ts), not a regex's guess at it.
      acceptedAnswer: { "@type": "Answer", text: plainInline(item.answer).trim() },
    })),
  };
}

/*
 * No HowTo markup (27 Nov 2026): Google retired HowTo rich results in September
 * 2023 and the live audit found it on 37 guides with a steps block. The steps
 * stay on the page as a numbered list; only the markup is gone
 * (tests/no-howto-markup.test.ts).
 */

/* -------------------------------------------------------------------------- */
/* Dataset (live open-data pages)                                             */
/* -------------------------------------------------------------------------- */

/**
 * The Generalitat's open-data licence ("Llicència oberta d'ús d'informació -
 * Catalunya"). It is the `attributionLink` the transparency portal returns
 * for every dataset these pages read (b4eh-r8up, gn9e-3qhr, ntc4-rnwr,
 * irrv-2mfc, tgns-3xuy; checked 30 Oct 2026 through /api/views/<id>.json).
 */
export const GENCAT_OPEN_DATA_LICENCE =
  "https://administraciodigital.gencat.cat/ca/dades/dades-obertes/informacio-practica/llicencies/";

/** Google ignores a Dataset whose description is shorter than this. */
export const DATASET_DESCRIPTION_MIN = 50;

export interface DatasetInput {
  /** Site-relative path of the page the dataset is shown on. */
  path: string;
  /** The page's own title or H1: what a reader sees the table called. */
  name: string;
  /** The page's meta description (50 to 5,000 characters). */
  description: string;
  locale: Locale;
  /** The public body that produces the data, as it signs its datasets. */
  creator: string;
  /** Licence URL, as the publisher states it. */
  license: string;
  /** Official dataset (or gazette) URLs the page's figures come from. */
  isBasedOn: string[];
  /** "Girona", "Província de Lleida", "Catalunya". */
  spatialCoverage: string;
  /** `townPlaceId` when the coverage is one municipality, so every page about it names the same Place. */
  spatialId?: string;
  /** ISO 8601 date or interval ("2026", "2023-05-28/2024-05-12"). */
  temporalCoverage?: string;
  /** ISO date the figures on the page were last read from the source. */
  dateModified?: string;
}

/**
 * Dataset markup for a page whose main content is a table of official open
 * data (Google Dataset Search). The creator and licence are the publisher's,
 * never ours: the page re-presents their data, filtered by place. Returns
 * null when the description is too short to qualify, rather than padding it.
 */
export function datasetSchema(input: DatasetInput): Json | null {
  const description = input.description.replace(/\s+/g, " ").trim();
  if (description.length < DATASET_DESCRIPTION_MIN || input.isBasedOn.length === 0) return null;
  const url = absoluteUrl(input.path);
  return {
    "@type": "Dataset",
    "@id": `${url}#dataset`,
    name: input.name,
    description,
    url,
    inLanguage: HTML_LANG[input.locale],
    isAccessibleForFree: true,
    creator: { "@type": "Organization", name: input.creator },
    license: input.license,
    isBasedOn: input.isBasedOn.length === 1 ? input.isBasedOn[0] : input.isBasedOn,
    spatialCoverage: { "@type": "Place", ...(input.spatialId ? { "@id": input.spatialId } : {}), name: input.spatialCoverage },
    ...(input.temporalCoverage ? { temporalCoverage: input.temporalCoverage } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  };
}

/* -------------------------------------------------------------------------- */
/* Event (official fairs calendar)                                            */
/* -------------------------------------------------------------------------- */

export interface TownEventInput {
  /** Site-relative path of the page that lists the event. */
  path: string;
  /** Stable id in the official dataset, for the node's `@id`. */
  id: string;
  name: string;
  /** ISO dates, as the official calendar gives them (or date-times with the offset, when the organiser gives the hours). */
  startDate: string;
  endDate: string;
  /** Municipality where it is held: the most precise place the source gives. */
  town: string;
  /** Province name ("Girona"). */
  region: string;
  /** Organiser's own website, when the source lists one. */
  url?: string | null;
  /** `townPlaceId` of the municipality, so the location is the same Place the town's other pages describe. */
  placeId?: string;
  /**
   * The venue as the official source writes it ("Plaça Major"), when it gives
   * one: the Place's name (Google: `location.name`, "the place or venue"), and
   * the municipality's Place becomes its `containedInPlace`. The address stays
   * at the municipality: no street address is made up from it.
   */
  venue?: string | null;
  /** Absolute URLs of a licensed photograph of the event itself (its crops); never a picture of something else. */
  image?: string[];
  /** One plain sentence on the event, from the organiser's own page (no Markdown). */
  description?: string;
  /** The organiser, as its own page (or the official calendar) names it, and its page when there is one. */
  organizer?: { name: string; url?: string | null };
  /** True only when an official source says entry is free (3 Dec 2026, Christmas fairs). */
  isAccessibleForFree?: boolean;
}

/**
 * An event from an official calendar that gives a name, dates and the
 * municipality. Google requires name, startDate and location with an
 * address; the address is the municipality, because that is all the source
 * says. A venue, organiser, description or image is added only when the
 * caller's source gives it (`venue`, `organizer`…); never a price.
 */
export function townEventSchema(input: TownEventInput): Json {
  return {
    "@type": "Event",
    "@id": `${absoluteUrl(input.path)}#event-${input.id}`,
    name: input.name,
    startDate: input.startDate,
    endDate: input.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      ...(input.venue
        ? { name: input.venue, ...(input.placeId ? { containedInPlace: { "@id": input.placeId } } : {}) }
        : { ...(input.placeId ? { "@id": input.placeId } : {}), name: input.town }),
      address: {
        "@type": "PostalAddress",
        addressLocality: input.town,
        addressRegion: input.region,
        addressCountry: "ES",
      },
    },
    ...(input.url ? { url: input.url } : {}),
    ...(input.image && input.image.length > 0 ? { image: input.image } : {}),
    ...(input.description ? { description: input.description } : {}),
    ...(input.organizer ? { organizer: { "@type": "Organization", name: input.organizer.name, ...(input.organizer.url ? { url: input.organizer.url } : {}) } } : {}),
    ...(input.isAccessibleForFree ? { isAccessibleForFree: true } : {}),
  };
}

/**
 * Wraps nodes in a single `@graph` document, dropping nulls and keeping the
 * page's structured data to one of each kind Google reads once: FAQPage
 * nodes are merged into the first (a question printed once), a second
 * BreadcrumbList is dropped, and so is a node identical to an earlier one.
 */
export function graph(nodes: (Json | null | undefined)[]): string {
  const out: Json[] = [];
  const seen = new Set<string>();
  let faq: Json | null = null;
  let breadcrumb = false;
  for (const node of nodes) {
    if (!node) continue;
    const key = JSON.stringify(node);
    if (seen.has(key)) continue;
    seen.add(key);
    if (node["@type"] === "FAQPage") {
      const questions = (node.mainEntity as Json[] | undefined) ?? [];
      if (!faq) {
        faq = { ...node, mainEntity: [...questions] };
        out.push(faq);
      } else {
        const merged = faq.mainEntity as Json[];
        const have = new Set(merged.map((q) => q.name));
        for (const q of questions) if (!have.has(q.name)) merged.push(q);
      }
      continue;
    }
    if (node["@type"] === "BreadcrumbList") {
      if (breadcrumb) continue;
      breadcrumb = true;
    }
    out.push(node);
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": out });
}
