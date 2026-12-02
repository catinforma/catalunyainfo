/**
 * The calculator's maths, free of data so the browser bundle stays small
 * (the client component imports this, never data.ts).
 */

/** The base the examples use: 100.000 € of base liquidable. */
export const EXAMPLE_BASE = 100_000;

/** Rate in hundred-thousandths of a per cent: 0,7686 % -> 76860 (Hisenda prints five decimals). */
export function rateUnits(ratePct: number): number {
  return Math.round(ratePct * 100_000);
}

/**
 * IBI cuota íntegra (art. 71.1 TRLRHL): base liquidable × rate, to the cent,
 * in integer arithmetic (cents × rate units / 10^7). Null for a base or rate
 * that is not a positive finite number.
 */
export function ibiQuota(baseEuros: number, ratePct: number): number | null {
  if (!Number.isFinite(baseEuros) || baseEuros <= 0 || !Number.isFinite(ratePct) || ratePct <= 0) return null;
  const cents = Math.round(baseEuros * 100);
  return Math.round((cents * rateUnits(ratePct)) / 1e7) / 100;
}

/** How many times the legal minimum a quota is, to two decimals (the coefficient a council applied, art. 95.4). */
export function coefficientOf(quota: number, minimum: number): number {
  return Math.round((quota / minimum) * 100) / 100;
}
