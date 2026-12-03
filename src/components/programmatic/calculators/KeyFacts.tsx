import { useId } from "react";

import { mdLinks } from "@/components/programmatic/calculators/md-links";

/**
 * The answer in a few lines, between a calculator's lead and the calculator
 * (lot 37B, 3 Dec 2026): what the page's searchers ask (GSC) as label/value
 * pairs, each value from the module's rules or engine. An unframed `.ci-facts`
 * list, not a key box: the calculator below is the page's framed box
 * (docs/DESIGN.md, one framed box per screen). The label is a small visible
 * sentence-case title. Values take mdLinks markdown.
 */
export function KeyFacts({ label, facts }: { label: string; facts: readonly { label: string; value: string }[] }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="mb-8">
      <p id={id} className="mb-2 text-sm font-semibold">
        {label}
      </p>
      <dl className="ci-facts">
        {facts.map((f) => (
          <div key={f.label} className="contents">
            <dt>{f.label}</dt>
            <dd>{mdLinks(f.value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
