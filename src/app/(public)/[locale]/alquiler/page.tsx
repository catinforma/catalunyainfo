import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NOT_FOUND_METADATA, RentHubRoute, rentHubMetadata } from "@/components/programmatic/rent-prices/routes";
import { rentHubAllowed, rentHubStaticParams } from "@/lib/programmatic/rent-prices/routing";

/**
 * /es/alquiler/ — Precio del alquiler por municipios: Catalonia's average rent and the 50 pilot towns
 * (PLA-10K 13.2), from the committed snapshot of the Incasòl deposit data
 * (lib/programmatic/rent-prices/). `es` only.
 */
export const revalidate = 86400;
// true: the publish group `lloguer` revalidates this path; self-hosted, a
// dynamicParams = false route then answers 404. Other locales still 404
// through notFound() below.
export const dynamicParams = true;

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return rentHubStaticParams("es");
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  return rentHubAllowed("es", locale) ? rentHubMetadata("es") : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale } = await params;
  if (!rentHubAllowed("es", locale)) notFound();
  return <RentHubRoute locale="es" />;
}
