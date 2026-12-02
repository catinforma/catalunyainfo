import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NOT_FOUND_METADATA, RentTownRoute, rentTownMetadata } from "@/components/programmatic/rent-prices/routes";
import { rentTownStaticParams, resolveRentTown } from "@/lib/programmatic/rent-prices/routing";

/**
 * /en/rent/<place>/ — one pilot town's average rent, its last 8 quarters, the
 * comarca, and one link to the zona tensionada checker (PLA-10K 13.2). `en` only;
 * a town outside the 50 answers 404. ISR once a day (see the hub).
 */
export const revalidate = 86400;
export const dynamicParams = true;

type Params = Promise<{ locale: string; place: string }>;

export function generateStaticParams() {
  return rentTownStaticParams("en", "place");
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, place } = await params;
  const town = resolveRentTown("en", locale, place);
  return town ? rentTownMetadata("en", town) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale, place } = await params;
  const town = resolveRentTown("en", locale, place);
  if (!town) notFound();
  return <RentTownRoute locale="en" town={town} />;
}
