import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NOT_FOUND_METADATA, WpTownRoute, wpTownMetadata } from "@/components/programmatic/water-price/routes";
import { resolveWpTown, wpTownStaticParams } from "@/lib/programmatic/water-price/routing";

/**
 * /en/water-price/<town>/ — one pilot town's 2026 water price (supply + cànon +
 * sewerage), the 12 m³ bill, the 2017-2026 series, operator and social
 * tariff. A town outside the 50, or another locale, answers 404.
 */
export const revalidate = 86400;
export const dynamicParams = true;

const FOLDER = "water-price";

type Params = Promise<{ locale: string; municipi: string }>;

export function generateStaticParams() {
  return wpTownStaticParams(FOLDER);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, municipi } = await params;
  const hit = resolveWpTown(FOLDER, locale, municipi);
  return hit ? wpTownMetadata(hit.locale, hit.town) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale, municipi } = await params;
  const hit = resolveWpTown(FOLDER, locale, municipi);
  if (!hit) notFound();
  return <WpTownRoute locale={hit.locale} town={hit.town} />;
}
