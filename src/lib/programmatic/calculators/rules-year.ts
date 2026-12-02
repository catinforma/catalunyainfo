/**
 * Which year's rules a calculator applies on a given day (Europe/Madrid).
 * Client-safe: no data, no server code.
 *
 * From RULES_2027_FROM the calculators that have official 2027 figures apply
 * them (net salary, extra pay, self-employed, subsidy, widow's pension,
 * dismissal's SMI note); every figure whose 2027 value is not published yet
 * keeps its 2026 value, and the page says so (calculators/year-2027.ts,
 * PENDING, "Cifras de 2026 que siguen"). Nothing is estimated.
 *
 * The browser picks the day itself (components/programmatic/calculators/
 * useMadridDay.ts), so a page built in December computes with the 2027 rules
 * at 00:00 on 1 January without a deploy; the server HTML follows when the
 * page is next regenerated (docs/CALCULATORS_2027.md, "1 Jan 2027 runbook").
 */

export const RULES_2027_FROM = "2027-01-01";

export type RulesYear = 2026 | 2027;

/** 2027 from 1 January 2027 (Madrid), 2026 before. */
export function rulesYearOn(day: string): RulesYear {
  return day >= RULES_2027_FROM ? 2027 : 2026;
}

/** Today's date in Madrid as YYYY-MM-DD (en-CA formats it that way). */
export function madridToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
