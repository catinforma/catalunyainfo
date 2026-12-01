import type { Locale } from "@/lib/i18n/config";
import { NEW_TAB_NOTE, PREFERRED_SOURCE_LABEL, PREFERRED_SOURCE_NOTE, PREFERRED_SOURCE_URL } from "@/lib/share/preferred-source";

export { PREFERRED_SOURCE_LABEL, PREFERRED_SOURCE_URL } from "@/lib/share/preferred-source";

/**
 * "Add to favorites" on Google (lib/share/preferred-source.ts has Google's
 * rules, read 1 Dec 2026). One short line after a page's first answer block:
 * the hubs (strikes, holidays, elections, the Spain 2027 calendar) and the
 * strike and election pages, never next to an ad box or a menu.
 *
 * Server-rendered text with a fixed height, no script and no image, so it
 * cannot shift the layout. The tap target is at least 24 px high (WCAG 2.5.8).
 */
export function PreferredSource({ locale, className }: { locale: Locale; className?: string }) {
  return (
    <p className={`ci-preferred-line${className ? ` ${className}` : ""}`}>
      <a href={PREFERRED_SOURCE_URL} rel="noopener" target="_blank" className="ci-preferred-source">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" focusable="false">
          <path fill="currentColor" d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" />
        </svg>
        {PREFERRED_SOURCE_LABEL[locale]}
        <span className="sr-only">{NEW_TAB_NOTE[locale]}</span>
      </a>{" "}
      <span className="ci-preferred-note">{PREFERRED_SOURCE_NOTE[locale]}</span>
    </p>
  );
}
