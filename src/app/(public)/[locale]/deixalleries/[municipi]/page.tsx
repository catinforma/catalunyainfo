import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NOT_FOUND_METADATA, RcTownRoute, rcTownMetadata } from "@/components/programmatic/recycling-centres/routes";
import { rcTownStaticParams, resolveRcTown } from "@/lib/programmatic/recycling-centres/routing";

/**
 * /ca/deixalleries/<town>/ and /es/deixalleries/<town>/ — one pilot town's recycling centres: open today?, weekly
 * hours, address, phone, what they take, mobile units (PLA-10K 13.2 pilot B).
 * A town outside the 50, or another locale, answers 404.
 */
export const revalidate = 1800;
export const dynamicParams = true;

const FOLDER = "deixalleries";

type Params = Promise<{ locale: string; municipi: string }>;

export function generateStaticParams() {
  return rcTownStaticParams(FOLDER, "municipi");
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, municipi } = await params;
  const hit = resolveRcTown(FOLDER, locale, municipi);
  return hit ? rcTownMetadata(hit.locale, hit.town) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale, municipi } = await params;
  const hit = resolveRcTown(FOLDER, locale, municipi);
  if (!hit) notFound();
  return <RcTownRoute locale={hit.locale} town={hit.town} />;
}
