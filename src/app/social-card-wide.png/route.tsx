import { socialCardResponse } from "@/lib/seo/social-card";
import { SHARE_CARD } from "@/lib/seo/share-card";

export const runtime = "nodejs";
export const revalidate = false;

/**
 * The default share card in 16:9, 1200 x 675 (lib/seo/social-card.tsx): the
 * og:image of every page with no photograph of its own (lib/seo/metadata.ts).
 * A new URL rather than a new size at /social-card.png, so no cache serves
 * the old 1200 x 630 file under the new declared size.
 */
export async function GET() {
  return socialCardResponse({ width: SHARE_CARD.width, height: SHARE_CARD.height });
}
