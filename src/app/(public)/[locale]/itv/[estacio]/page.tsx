import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ItvStationRoute, NOT_FOUND_METADATA, itvStationMetadata } from "@/components/programmatic/itv-stations/routes";
import { itvStationStaticParams, resolveItvStation } from "@/lib/programmatic/itv-stations/routing";

/**
 * /ca/itv/<station>/ and /es/itv/<station>/ — one ITV station: open today and on Saturday, weekly
 * hours, special days, address, phone, booking link, maximum price, nearest
 * stations. A slug that is not a station, or another locale, answers 404.
 */
export const revalidate = 1800;
export const dynamicParams = true;

const FOLDER = "itv";

type Params = Promise<{ locale: string; estacio: string }>;

export function generateStaticParams() {
  return itvStationStaticParams(FOLDER, "estacio");
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, estacio } = await params;
  const hit = resolveItvStation(FOLDER, locale, estacio);
  return hit ? itvStationMetadata(hit.locale, hit.station) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale, estacio } = await params;
  const hit = resolveItvStation(FOLDER, locale, estacio);
  if (!hit) notFound();
  return <ItvStationRoute locale={hit.locale} station={hit.station} />;
}
