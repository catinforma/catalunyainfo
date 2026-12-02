import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LtHubRoute, NOT_FOUND_METADATA, ltHubMetadata } from "@/components/programmatic/local-taxes/routes";
import { ltHubStaticParams, ltLocaleFor } from "@/lib/programmatic/local-taxes/routing";

/**
 * /es/impuestos-municipales/ — the municipal taxes (IBI, road tax, ICIO, IAE) of the 50 largest
 * Catalan towns in 2026 and the IBI calculator (lib/programmatic/local-taxes/).
 * Any other locale is a 404.
 */
// Daily: the figures only change with a deploy; the town-hub links are dated.
export const revalidate = 86400;
// true: the publish group `impostos-municipals` revalidates this path; self-hosted, a
// dynamicParams = false route then answers 404. Other locales still 404 through notFound().
export const dynamicParams = true;

const FOLDER = "impuestos-municipales";

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return ltHubStaticParams(FOLDER);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = ltLocaleFor(FOLDER, (await params).locale);
  return locale ? ltHubMetadata(locale) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const locale = ltLocaleFor(FOLDER, (await params).locale);
  if (!locale) notFound();
  return <LtHubRoute locale={locale} />;
}
