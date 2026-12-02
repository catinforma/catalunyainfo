import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LtTownRoute, NOT_FOUND_METADATA, ltTownMetadata } from "@/components/programmatic/local-taxes/routes";
import { ltTownStaticParams, resolveLtTown } from "@/lib/programmatic/local-taxes/routing";

/**
 * /es/impuestos-municipales/<town>/ — one pilot town's 2026 IBI rates, road tax (IVTM) table,
 * ICIO and IAE, with the IBI calculator. A town outside the 50, or another
 * locale, answers 404.
 */
export const revalidate = 86400;
export const dynamicParams = true;

const FOLDER = "impuestos-municipales";

type Params = Promise<{ locale: string; municipi: string }>;

export function generateStaticParams() {
  return ltTownStaticParams(FOLDER);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, municipi } = await params;
  const hit = resolveLtTown(FOLDER, locale, municipi);
  return hit ? ltTownMetadata(hit.locale, hit.town) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale, municipi } = await params;
  const hit = resolveLtTown(FOLDER, locale, municipi);
  if (!hit) notFound();
  return <LtTownRoute locale={hit.locale} town={hit.town} />;
}
