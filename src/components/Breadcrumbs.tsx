import { IntentLink } from "@/components/nav/IntentLink";

import { getMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

export interface Crumb {
  label: string;
  href: string;
}

/**
 * Rendered in the initial HTML, always. The matching BreadcrumbList JSON-LD is
 * emitted by the page, built from this same array so the two can never drift.
 */
export function Breadcrumbs({ items, locale }: { items: Crumb[]; locale: Locale }) {
  const t = getMessages(locale);
  if (items.length === 0) return null;

  return (
    <nav aria-label={t.common.breadcrumb} className="mb-3 text-xs text-[var(--color-muted)] md:mb-5">
      <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 gap-y-1 p-0">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          // On phones the current page's crumb is dropped (it repeats the H1
          // right below it, often over two lines), with the separator before
          // it. The JSON-LD keeps the full trail.
          return (
            <li key={item.href} className={isLast ? "flex items-center gap-2 max-md:hidden" : "flex items-center gap-2"}>
              {isLast ? (
                <span aria-current="page" className="text-[var(--color-ink-soft)]">
                  {item.label}
                </span>
              ) : (
                <IntentLink href={item.href}>{item.label}</IntentLink>
              )}
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className={index === items.length - 2 ? "text-[var(--color-faint)] max-md:hidden" : "text-[var(--color-faint)]"}
                >
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
