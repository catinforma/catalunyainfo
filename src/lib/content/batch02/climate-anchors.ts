import { slugifyAnchor } from "@/lib/content/blocks";
import type { Locale } from "@/lib/i18n/config";

import { b2href } from "./shared";

/**
 * The weather guide's month names, the old month heading and its anchor id,
 * in a module of their own (3 Dec 2026, lot 35B) so other guides can link a
 * month section ("#barcelona-in-december") without importing climate.ts:
 * climate-months.ts imports calcots.ts, so calcots.ts importing climate.ts
 * would be a cycle.
 */
export const CLIMATE_MONTHS: Record<Locale, string[]> = {
  ca: ["Gener", "Febrer", "Març", "Abril", "Maig", "Juny", "Juliol", "Agost", "Setembre", "Octubre", "Novembre", "Desembre"],
  es: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

/** The month heading the anchors were made from: "Barcelona al gener" / "Barcelona en enero" / "Barcelona in January". */
export function monthHeading(locale: Locale, i: number): string {
  const month = CLIMATE_MONTHS[locale][i] ?? "";
  if (locale === "en") return `Barcelona in ${month}`;
  if (locale === "es") return `Barcelona en ${month.toLowerCase()}`;
  const lower = month.toLowerCase();
  return `Barcelona ${/^[ao]/.test(lower) ? "a l'" : "al "}${lower}`;
}

/** The anchor id of month `i`'s section in the weather guide, per language. */
export function monthAnchor(locale: Locale, i: number): string {
  return slugifyAnchor(monthHeading(locale, i));
}

/** A markdown link to month `i`'s section of the weather guide (0 = January). */
export function weatherMonthLink(locale: Locale, i: number, label: string): string {
  return `[${label}](${b2href("climate", locale)}#${monthAnchor(locale, i)})`;
}
