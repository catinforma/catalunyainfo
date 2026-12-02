import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ItvStationRoute, NOT_FOUND_METADATA, itvStationMetadata } from "@/components/programmatic/itv-stations/routes";
import { itvStationStaticParams, resolveItvStation } from "@/lib/programmatic/itv-stations/routing";

/**
 * /en/itv-stations-catalonia/<station>/ — one ITV station: open today and on Saturday, weekly
 * hours, special days, address, phone, booking link, maximum price, nearest
 * stations. A slug that is not a station, or another locale, answers 404.
 */
export const revalidate = 1800;
export const dynamicParams = true;

const FOLDER = "itv-stations-catalonia";

type Params = Promise<{ locale: string; station: string }>;

export function generateStaticParams() {
  return itvStationStaticParams(FOLDER, "station");
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, station } = await params;
  const hit = resolveItvStation(FOLDER, locale, station);
  return hit ? itvStationMetadata(hit.locale, hit.station) : NOT_FOUND_METADATA;
}

export default async function Page({ params }: { params: Params }) {
  const { locale, station } = await params;
  const hit = resolveItvStation(FOLDER, locale, station);
  if (!hit) notFound();
  return <ItvStationRoute locale={hit.locale} station={hit.station} />;
}
