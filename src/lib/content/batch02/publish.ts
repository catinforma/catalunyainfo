import "server-only";

import type { Block } from "@/lib/content/blocks";
import { IMAGES } from "@/lib/content/images";
import {
  publishArticle,
  upsertImages,
  type ArticleSpec,
  type ImageSpec,
  type PublishResult,
} from "@/lib/content/publish-article";
import { LOCALES, type Locale } from "@/lib/i18n/config";

import { PARKING, TRANSPORT, ZBE } from "./barcelona-practical";
import { CERDANYA, GIRONA, MONTSERRAT_FREE } from "./day-trips";
import { RIPOLLES, SETCASES, SNOW } from "./pyrenees";
import { withReadNext, type B2Article, type B2Edition, type B2SpanishArticle, type B2UnkeyedArticle } from "./shared";

/**
 * Publisher for editorial batch 02.
 *
 * Same shape as `features/publish.ts`: one spec per article, images resolved
 * first because block bodies reference media by row id, and the in-article
 * image dropped a third of the way down where it gives the reader a break
 * without competing with the lead.
 *
 * Published in the order the editorial package specified, which is also the
 * order the internal links point in: the Barcelona Practical cluster first, so
 * the day trips and the Pyrenees pages have somewhere to link back to.
 */

const IMAGE_BY_KEY = new Map(IMAGES.map((image) => [image.key, image]));

export const BATCH_02: B2Article[] = [
  TRANSPORT,
  ZBE,
  GIRONA,
  MONTSERRAT_FREE,
  RIPOLLES,
  SETCASES,
  CERDANYA,
  PARKING,
  SNOW,
];

/** What the publisher reads from an article besides its editions. */
type B2ArticleBase = Omit<B2Article, "key" | "editions">;

function imagesFor(article: B2ArticleBase): ImageSpec[] {
  const specs: ImageSpec[] = [];

  const add = (
    key: string | undefined,
    alt: Record<Locale, string> | undefined,
    caption: Record<Locale, string> | undefined,
  ) => {
    if (!key) return;
    const file = IMAGE_BY_KEY.get(key);
    if (!file) return;
    specs.push({
      key,
      url: file.url,
      width: file.width,
      height: file.height,
      blurDataUrl: file.blurDataUrl,
      // Attribution travels from the download sidecar through the manifest, so
      // for a CC BY-SA photograph it cannot get separated from the file.
      credit: file.credit ?? "CatalunyaInfo",
      creditUrl: file.creditUrl ?? null,
      license: file.license ?? null,
      alt: alt ?? {},
      caption: caption ?? {},
    });
  };

  add(article.heroKey, article.heroAlt, article.heroCaption);
  add(article.secondaryKey, article.secondaryAlt, article.secondaryCaption);
  return specs;
}

export async function publishB2Article(article: B2Article): Promise<PublishResult> {
  return publishEditions(article, LOCALES.map((locale): [Locale, B2Edition] => [locale, article.editions[locale]]));
}

/**
 * A page published in Spanish only (6 Nov 2026: the 11N city pages): the same
 * publisher, with the one edition. No Catalan or English translation row is
 * written, so hreflang lists the Spanish URL alone.
 */
export async function publishB2SpanishArticle(article: B2SpanishArticle): Promise<PublishResult> {
  return publishEditions(article, [["es", article.editions.es]]);
}

/**
 * A page with no registry key (10 Nov 2026: the 11N city pages and the
 * Spain-wide 11N page): every edition it has, ca, es and en, in one entry, so
 * hreflang lists the three URLs.
 */
export async function publishB2UnkeyedArticle(article: B2UnkeyedArticle): Promise<PublishResult> {
  const editions = LOCALES.flatMap((locale): [Locale, B2Edition][] => {
    const edition = article.editions[locale];
    return edition ? [[locale, edition]] : [];
  });
  return publishEditions(article, editions);
}

async function publishEditions(article: B2ArticleBase, editions: [Locale, B2Edition][]): Promise<PublishResult> {
  const images = imagesFor(article);
  const mediaIds = images.length > 0 ? await upsertImages(images) : new Map<string, string>();
  // The template already renders the hero in the article header. Putting the
  // same file in the body as well is what made every page in this batch show
  // one photograph twice, so the body gets the second image or nothing.
  const inlineMediaId = article.secondaryKey ? mediaIds.get(article.secondaryKey) : undefined;

  const spec: ArticleSpec = {
    entryKey: article.entryKey,
    type: article.entryType ?? "guide",
    categoryKey: article.categoryKey,
    isFeatured: false,
    heroKey: images.length > 0 ? article.heroKey : undefined,
    noPhotoReason: article.noPhotoReason,
    images,
    sources: article.sources.map((source) => ({
      name: source.name,
      url: source.url,
      publisher: source.publisher ?? null,
      ref: source.ref ?? null,
      type: "official" as const,
    })),
    publishedAt: new Date(article.publishedAt),
    lastVerifiedAt: new Date(`${article.verifiedAt}T12:00:00+02:00`),
    editions: editions.map(([locale, edition]) => {
      const body: Block[] = withReadNext([...edition.blocks], locale);

      if (inlineMediaId) {
        body.splice(Math.min(6, body.length), 0, {
          type: "image",
          mediaId: inlineMediaId,
          size: "wide",
        });
      }

      return {
        locale,
        path: edition.path,
        title: edition.title,
        excerpt: edition.excerpt,
        seoTitle: edition.seoTitle,
        seoDescription: edition.seoDescription,
        body,
      };
    }),
  };

  return publishArticle(spec);
}

/**
 * @param from,to optional slice, so the caller can publish in batches that fit
 * inside a serverless function's time limit.
 */
export async function publishBatch02(from = 0, to = BATCH_02.length): Promise<PublishResult[]> {
  const results: PublishResult[] = [];
  for (const article of BATCH_02.slice(from, to)) {
    results.push(await publishB2Article(article));
  }
  return results;
}
