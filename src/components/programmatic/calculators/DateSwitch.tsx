"use client";

import type { ReactNode } from "react";

import { useMadridDay } from "./useMadridDay";

/**
 * Shows `after` from the day `on` (Europe/Madrid), `before` until then. The
 * server renders the state of its own day (`serverToday`, the build day on a
 * static page); the browser re-checks its own date after hydration, so a page
 * built in December switches on 1 January without a new build.
 */
export function DateSwitch({ on, serverToday, before, after }: { on: string; serverToday: string; before: ReactNode; after: ReactNode }) {
  const today = useMadridDay(serverToday);
  return <>{today >= on ? after : before}</>;
}
