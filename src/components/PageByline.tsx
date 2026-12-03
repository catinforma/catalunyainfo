import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { RecentNews } from "@/components/RecentNews";
import { BYLINE_BY, reviewedPhrase, siteAuthorPath } from "@/lib/content/author";
import { OWNER } from "@/lib/content/pages/institutional";
import type { Locale } from "@/lib/i18n/config";
import { authoredPageNode, graph } from "@/lib/seo/jsonld";
import { topicPhoto } from "@/lib/seo/topic-photos";

/**
 * "Per Martí Aguilera · revisat el 30 d'octubre de 2026": the byline of the
 * code-built data pages (holidays, calculators, live data), with the same
 * author and author page as the guides' (lib/content/author.ts), and its
 * WebPage markup (`author`; `reviewedBy` and `lastReviewed` only with a date).
 *
 * `reviewedOn` is the day the page already prints as when its official data
 * or rules were read or checked; a page that tracks no such day passes none
 * and shows the name alone. Never a date made up for the byline.
 *
 * `photo`: the page shows a photograph whose ImageObject is `<url>#photo`
 * (place-photos.ts); by default, whether its path has a topic photograph
 * (lib/seo/topic-photos.ts, shown by components/TopicPhoto.tsx).
 */
export function PageByline({
  locale,
  path,
  name,
  reviewedOn = null,
  photo,
  className = "mt-3",
}: {
  locale: Locale;
  path: string;
  /** The page's H1. */
  name: string;
  reviewedOn?: string | null;
  photo?: boolean;
  className?: string;
}) {
  const withPhoto = photo ?? topicPhoto(path, locale) !== null;
  return (
    <>
      <p className={`${className} text-xs text-[var(--color-muted)]`}>
        {BYLINE_BY[locale]}{" "}
        <Link prefetch={false} href={siteAuthorPath(locale)}>
          {OWNER.name}
        </Link>
        {reviewedOn ? (
          <>
            {" · "}
            <time dateTime={reviewedOn}>{reviewedPhrase(reviewedOn, locale)}</time>
          </>
        ) : null}
      </p>
      {/* The service-news pieces of the last 7 days whose hub is this page (lot 38A); nothing on the others. */}
      <RecentNews locale={locale} path={path} />
      <JsonLd json={graph([authoredPageNode({ path, name, locale, reviewedOn, photo: withPhoto })])} />
    </>
  );
}
