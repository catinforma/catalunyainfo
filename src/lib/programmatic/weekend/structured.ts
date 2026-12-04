/**
 * Structured data of the weekend pages (hub and zone pages, ca/es/en).
 *
 * 4 Dec 2026: no Event markup any more. Until then the hubs and zone pages
 * marked up each official-calendar fair they listed as an Event (since
 * de92be74), but these are list pages: Google's Event guidelines want the
 * markup on the page of the event itself, not on a page that lists many (same
 * reasoning as lot 42C, docs/SEO_EXPERIMENTS.md). What stays is what describes
 * these pages: BreadcrumbList (routes.tsx, EnglishWeekend.tsx) and the FAQPage
 * built from the visible FAQ.
 */

import type { Block } from "@/lib/content/blocks";
import { faqSchema } from "@/lib/seo/jsonld";

/**
 * FAQPage JSON-LD from the same items the page shows in its visible FAQ
 * (`facts.ts`); null when the page has none. One per page.
 */
export function weekendFaqNode(items: readonly { question: string; answer: string }[]) {
  return items.length > 0 ? faqSchema([{ type: "faq", items: [...items] } as Block]) : null;
}
