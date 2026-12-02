"use client";

import { useSyncExternalStore } from "react";

import { madridToday } from "@/lib/programmatic/calculators/rules-year";

const noop = () => () => {};

/**
 * Today's date in Madrid (YYYY-MM-DD). The server renders `serverToday` (the
 * day of the render: the build or the last regeneration); after hydration the
 * browser reads its own clock, so a calculator built in December computes
 * with the 2027 rules from 00:00 on 1 January without a new build, and React
 * re-renders instead of reporting a hydration mismatch.
 */
export function useMadridDay(serverToday: string): string {
  return useSyncExternalStore(noop, madridToday, () => serverToday);
}
