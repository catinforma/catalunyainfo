import type { ReactNode } from "react";

import { OpenFoldOnHash } from "@/components/OpenFoldOnHash";

/**
 * One folded stretch of a long page (3 Dec 2026, lot 33B): a native <details>,
 * closed, whose summary says what is inside ("The 7 past strikes, with their
 * minimum services"). Used for archives, reference sections, long lists and
 * long source lists, never for the answer. The content stays in the server
 * HTML (search engines read it; find-in-page opens it in Chromium), it opens
 * with no script, and the summary is the browser's own button: keyboard and
 * screen-reader support come with the element (accessibility skill: prefer
 * native elements). It shifts nothing on load: closed is its server state.
 *
 * One look on every template (strike hubs, holiday town pages): a rule above
 * and below, the summary in semibold ink-soft at a 44 px tap height, like the
 * phone index and the past-holidays fold. No globals.css rule of its own
 * (Tailwind utilities on the design tokens). The body keeps the article's
 * vertical rhythm (the 1.15em flow gap of `.ci-prose > * + *`); headings
 * inside keep their `.ci-prose h2/h3` margins.
 *
 * Never inside a second `.ci-prose`: the ad runtime picks the prose column
 * with the most direct H2s, and the headings in here must stay out of it
 * (components/AdsRuntime.tsx): no ad unit is ever placed in a closed fold.
 */
export function Fold({ summary, id, children, className }: { summary: ReactNode; id?: string; children: ReactNode; className?: string }) {
  return (
    <details id={id} className={`ci-fold border-y border-[var(--color-rule)] [&[open]]:pb-6${className ? ` ${className}` : ""}`}>
      <summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-[var(--color-ink-soft)]">{summary}</summary>
      <div className="[&>*+*]:mt-[1.15em] [&>:first-child]:mt-3">{children}</div>
      <OpenFoldOnHash />
    </details>
  );
}
