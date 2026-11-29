import { socialCardResponse } from "@/lib/seo/social-card";

export const runtime = "nodejs";
export const revalidate = false;

/**
 * The original default social card, 1200 x 630 (lib/seo/social-card.tsx).
 * No page names it since 29 Nov 2026 (they use /social-card-wide.png, 16:9);
 * it stays for the previews already shared with this URL.
 */
export async function GET() {
  return socialCardResponse({ width: 1200, height: 630 });
}
