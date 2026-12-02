import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NOT_FOUND_METADATA, WpHubRoute, wpHubMetadata } from "@/components/programmatic/water-price/routes";
import { wpHubStaticParams, wpLocaleFor } from "@/lib/programmatic/water-price/routing";

/**
 * /en/water-price/ — the 2026 water price of the 50 largest Catalan towns, ranked, with
 * the Catalan mean (ACA open data; lib/programmatic/water-price/). Any other
 * locale is a 404.
 */
// Daily: the figures only change with a deploy; the town-hub links are dated.
export const revalidate = 86400;
// true: the publish group `preu-aigua` revalidates this path; self-hosted, a
// dynamicParams = false route then answers 404. Other locales still 404 through notFound().
export const dynamicParams = true;

const FOLDER = "water-price";

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return wpHubStaticParams(FOLDER);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = wpLocaleFor(FOLDER, (await params).locale);
  return locale ? wpHubMetadata(locale) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const locale = wpLocaleFor(FOLDER, (await params).locale);
  if (!locale) notFound();
  return <WpHubRoute locale={locale} />;
}
