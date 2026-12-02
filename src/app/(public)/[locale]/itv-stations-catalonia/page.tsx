import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ItvHubRoute, NOT_FOUND_METADATA, itvHubMetadata } from "@/components/programmatic/itv-stations/routes";
import { itvHubStaticParams, itvLocaleFor } from "@/lib/programmatic/itv-stations/routing";

/**
 * /en/itv-stations-catalonia/ — the 50 ITV stations of Catalonia and whether each opens today
 * and on Saturday, from the committed snapshot of the Generalitat's register
 * (lib/programmatic/itv-stations/). Any other locale is a 404.
 */
// Half-hourly: "today" and "now" move; the page names the date and time it answers for.
export const revalidate = 1800;
// true: the publish group `itv-estacions` revalidates this path; self-hosted, a
// dynamicParams = false route then answers 404. Other locales still 404
// through notFound() below.
export const dynamicParams = true;

const FOLDER = "itv-stations-catalonia";

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return itvHubStaticParams(FOLDER);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = itvLocaleFor(FOLDER, (await params).locale);
  return locale ? itvHubMetadata(locale) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const locale = itvLocaleFor(FOLDER, (await params).locale);
  if (!locale) notFound();
  return <ItvHubRoute locale={locale} />;
}
