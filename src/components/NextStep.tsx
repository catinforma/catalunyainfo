import { IntentLink } from "@/components/nav/IntentLink";
import { NextStepView } from "@/components/NextStepView";

import { NEXT_STEP_TITLE, type NextStep as NextStepData } from "@/lib/engagement/next-step-core";
import type { Locale } from "@/lib/i18n/config";

/**
 * "Siguiente paso útil": the box right after a page's answer
 * (lib/engagement/next-step.ts decides the links). Server-rendered, with no
 * state of its own, so it cannot shift the layout.
 *
 * The callout's tip colours (the same as "Lee también"), a navigation
 * landmark named by its title, and `data-ci-placement="next_step"`, which the
 * one click listener (AnalyticsClicks.tsx) reports as `related_content_click`
 * with `link_context: "next_step"`. A paragraph title rather than a heading,
 * so the page's outline and its "In this page" index stay as they were.
 *
 * 1 Dec 2026 (plan 9.1, the 14-day test): a step with a `measure`
 * (lib/engagement/next-path.ts: the town, date and 2027 city holiday pages)
 * is the rebuilt box. Each link gets its step word ("Festius", "Llum") before
 * it and a `data-ci-target`, the box a `data-ci-position` and its test
 * family, so the listener also sends `next_step_click`, and NextStepView (an
 * empty hidden span: no layout) sends `next_step_view` once it is half on
 * screen. Without a `measure` the box is the old one, unchanged.
 *
 * Links prefetch on intent (IntentLink), not on entering the viewport: the box
 * sits near the top of every page that has it, so a plain Link sent the origin
 * an uncached RSC prefetch (route tree + segments) for each target on every
 * page view (a scrolled 29N town page sent 12 such requests, measured 23 Nov
 * 2026; tests/election-prefetch.test.ts).
 */
export function NextStep({ step, locale, className }: { step: NextStepData | null; locale: Locale; className?: string }) {
  if (!step || step.links.length === 0) return null;
  const measure = step.measure;
  return (
    <nav
      aria-labelledby="ci-next-step-title"
      className={`ci-callout ci-callout-tip ci-next-step${measure ? " is-path" : ""}${className ? ` ${className}` : ""}`}
      data-ci-placement="next_step"
      data-ci-family={measure ? measure.family : step.family}
      data-ci-position={measure?.position}
    >
      {measure ? <NextStepView locale={locale} /> : null}
      <p id="ci-next-step-title" className="ci-next-step-title">
        {NEXT_STEP_TITLE[locale]}
      </p>
      <ul className="ci-next-step-list">
        {step.links.map((link) => (
          <li key={link.href}>
            {measure && link.kind ? <span className="ci-next-step-kind">{link.kind}</span> : null}
            <span className="ci-next-step-body">
              <IntentLink href={link.href} data-ci-target={measure ? link.target : undefined}>
                {link.label}
              </IntentLink>
              {link.note ? <span className="ci-next-step-note">{link.note}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
