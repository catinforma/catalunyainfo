import { parseBody, type Block } from "../src/lib/content/blocks.ts";
import { resolveDateWindows } from "../src/lib/content/date-window.ts";
import { resolveElectionPhased } from "../src/lib/content/election-phased.ts";

/**
 * The 29N guides as they read before the vote (24 Nov 2026): the election-night,
 * Congress-results and how-to-vote guides store `electionPhased` blocks, and the
 * tests written for the pre-vote wording read them through here, at a fixed day
 * before polling day, so they do not move when the calendar does. The tests of
 * the wording from 30 Nov are in election-guides-after.test.ts.
 *
 * 27 Nov 2026: the `pre` text holds a `dateWindow` that links the results site
 * from Sat 28 Nov (`onceSiteOpens`, election-after.ts); the page resolves both
 * kinds of block with the same instant, and so does this.
 */
export const PRE_VOTE_DAY = new Date("2026-11-24T12:00:00Z");

/** Sat 28 Nov 2026, noon in Madrid: the results site is open (note of 26 Nov), polling day is tomorrow. */
export const SITE_OPEN_DAY = new Date("2026-11-28T11:00:00Z");

export function preVote(blocks: unknown[], at: Date = PRE_VOTE_DAY): Block[] {
  return resolveDateWindows(resolveElectionPhased(parseBody(blocks), at), at);
}
