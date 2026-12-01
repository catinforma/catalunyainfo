import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NOT_FOUND_METADATA, RentHubRoute, rentHubMetadata } from "@/components/programmatic/rent-prices/routes";
import { rentHubAllowed, rentHubStaticParams } from "@/lib/programmatic/rent-prices/routing";

/**
 * /en/rent/ — Average rent by town: Catalonia's average rent and the 50 pilot towns
 * (PLA-10K 13.2), from the committed snapshot of the Incasòl deposit data
 * (lib/programmatic/rent-prices/). `en` only.
 */
export const revalidate = 86400;
// true: the publish group `lloguer` revalidates this path; self-hosted, a
// dynamicParams = false route then answers 404. Other locales still 404
// through notFound() below.
export const dynamicParams = true;

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return rentHubStaticParams("en");
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  return rentHubAllowed("en", locale) ? rentHubMetadata("en") : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale } = await params;
  if (!rentHubAllowed("en", locale)) notFound();
  return <RentHubRoute locale="en" />;
}
