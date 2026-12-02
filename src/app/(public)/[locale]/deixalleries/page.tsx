import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NOT_FOUND_METADATA, RcHubRoute, rcHubMetadata } from "@/components/programmatic/recycling-centres/routes";
import { rcHubStaticParams, rcLocaleFor } from "@/lib/programmatic/recycling-centres/routing";

/**
 * /ca/deixalleries/ and /es/deixalleries/ — the recycling centres (deixalleries) of the 50 pilot towns and
 * whether each opens today (PLA-10K 13.2 pilot B), from the committed snapshot
 * of the Generalitat's register (lib/programmatic/recycling-centres/). Any
 * other locale is a 404.
 */
// Half-hourly: "today" and "now" move; the page names the date and time it answers for.
export const revalidate = 1800;
// true: the publish group `deixalleries` revalidates this path; self-hosted, a
// dynamicParams = false route then answers 404. Other locales still 404
// through notFound() below.
export const dynamicParams = true;

const FOLDER = "deixalleries";

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return rcHubStaticParams(FOLDER);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = rcLocaleFor(FOLDER, (await params).locale);
  return locale ? rcHubMetadata(locale) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const locale = rcLocaleFor(FOLDER, (await params).locale);
  if (!locale) notFound();
  return <RcHubRoute locale={locale} />;
}
