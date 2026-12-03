import { addDays } from "@/lib/content/holidays/calendar";

import { LIVE_SNIPPETS, SNIPPET_HOLDS } from "./copy";
import { hasEnglish, townByIne, towns } from "./data";
import { FAIRS_LOCALES, townPath } from "./paths";
import { fairHasEvent } from "./structured";

/**
 * The nightly re-render of the fair town pages whose search snippet changes
 * by date (28 Nov 2026, worker 11F). The town pages are `revalidate = false`:
 * their title and description read the Madrid day when they render
 * (routes.tsx), so without this they would keep the snippet they were built
 * with until the next deploy.
 *
 * Switch nights, for each town:
 *  - a lapsing SNIPPET_HOLDS entry: the day after its `until`;
 *  - a LIVE_SNIPPETS entry: its `from`, and the day after its `until`.
 * Barcelona: 2 Dec 2026 (hold ends, Santa Llúcia snippet starts) and 24 Dec
 * (back to the all-fairs snippet). The 00:05 cron (api/cron/publish-scheduled)
 * revalidates and purges the town's ca/es/en pages on those nights only: 3
 * URLs; every other night the list is empty.
 */
export function snippetSwitchNights(ine: string): string[] {
  const nights: string[] = [];
  const hold = SNIPPET_HOLDS[ine];
  if (hold?.lapses) nights.push(addDays(hold.until, 1));
  const live = LIVE_SNIPPETS[ine];
  if (live) nights.push(live.from, addDays(live.until, 1));
  return [...new Set(nights)].sort();
}

/** Paths for `revalidatePath` (no trailing slash) on `today`'s 00:05 run; empty on the other nights. */
export function snippetRefreshPaths(today: string): string[] {
  const paths: string[] = [];
  for (const ine of new Set([...Object.keys(SNIPPET_HOLDS), ...Object.keys(LIVE_SNIPPETS)])) {
    if (!snippetSwitchNights(ine).includes(today)) continue;
    const town = townByIne(ine);
    if (!town) continue;
    for (const locale of FAIRS_LOCALES) {
      if (locale === "en" && !hasEnglish(town)) continue;
      paths.push(townPath(locale, town.slug).replace(/\/$/, ""));
    }
  }
  return paths;
}

/**
 * The town pages whose Event markup changes on `today`'s 00:05 run (3 Dec
 * 2026): a fair that ended yesterday drops its Event (structured.ts
 * `fairHasEvent`), so its town's ca/es/en pages are re-rendered that night.
 * Only towns with such a fair; most nights the list is empty.
 */
export function eventEndRefreshPaths(today: string): string[] {
  const yesterday = addDays(today, -1);
  const paths: string[] = [];
  for (const town of towns()) {
    if (!town.fairs.some((f) => f.end === yesterday && fairHasEvent(f, yesterday))) continue;
    for (const locale of FAIRS_LOCALES) {
      if (locale === "en" && !hasEnglish(town)) continue;
      paths.push(townPath(locale, town.slug).replace(/\/$/, ""));
    }
  }
  return paths;
}
