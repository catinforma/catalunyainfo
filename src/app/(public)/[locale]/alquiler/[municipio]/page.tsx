import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NOT_FOUND_METADATA, RentTownRoute, rentTownMetadata } from "@/components/programmatic/rent-prices/routes";
import { rentTownStaticParams, resolveRentTown } from "@/lib/programmatic/rent-prices/routing";

/**
 * /es/alquiler/<municipio>/ — one pilot town's average rent, its last 8 quarters, the
 * comarca, and one link to the zona tensionada checker (PLA-10K 13.2). `es` only;
 * a town outside the 50 answers 404. ISR once a day (see the hub).
 */
export const revalidate = 86400;
export const dynamicParams = true;

type Params = Promise<{ locale: string; municipio: string }>;

export function generateStaticParams() {
  return rentTownStaticParams("es", "municipio");
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, municipio } = await params;
  const town = resolveRentTown("es", locale, municipio);
  return town ? rentTownMetadata("es", town) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale, municipio } = await params;
  const town = resolveRentTown("es", locale, municipio);
  if (!town) notFound();
  return <RentTownRoute locale="es" town={town} />;
}
