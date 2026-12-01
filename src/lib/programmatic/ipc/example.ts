import { euros, monthText, num, rate, type IpcLocale } from "./copy";
import type { Latest } from "./series";

/**
 * The worked example on "IPC hoy" (PLA-10K 6.4, 1 Dec 2026: "under each
 * result, a worked example"): an amount updated with the page's newest
 * all-items annual rate, and with Catalonia's rate for that same month when
 * the page carries it (GSC 4 Nov-1 Dec 2026: "ipc catalunya 2026" and "ipc
 * octubre 2026 catalunya" are the page's top queries in es and ca).
 *
 * Every figure comes from the data the page prints (the INE's API or the
 * committed snapshot, and catalonia.ts); nothing is typed here but the
 * example amount. Pure.
 */

/** The example amount (euros). */
export const EXAMPLE_AMOUNT = 1000;

/** `amount` updated by an annual rate with one decimal, in cents (integer tenths, so 4.9 % of 1.000 € is exactly 49,00 €). */
export function updateAmount(amount: number, ratePct: number): { updated: number; change: number } {
  const tenths = Math.round(ratePct * 10);
  const cents = Math.round(amount * 100);
  const updatedCents = Math.round((cents * (1000 + tenths)) / 1000);
  return { updated: updatedCents / 100, change: (updatedCents - cents) / 100 };
}

export interface IpcExample {
  heading: string;
  /** The national step, then Catalonia's when the page has it for the same month. */
  lines: string[];
  note: string;
}

const L = <T>(locale: IpcLocale, v: Record<IpcLocale, T>): T => v[locale];

export function ipcExample(locale: IpcLocale, latest: Latest | null, catalonia: { month: string; annual: number } | null = null, amount: number = EXAMPLE_AMOUNT): IpcExample | null {
  if (!latest) return null;
  const m = latest.month;
  const a = euros(amount, locale);
  const spain = updateAmount(amount, latest.general);
  const r = rate(latest.general, locale);
  const formula = (ratePct: number, res: number) => `${a} × (1 + ${num(ratePct, 1, locale)} / 100) = ${euros(res, locale)}`;
  const moves = (change: number) =>
    change < 0
      ? L(locale, { es: `Baja ${euros(-change, "es")}`, ca: `Baixa ${euros(-change, "ca")}`, en: `It falls by ${euros(-change, "en")}` })
      : L(locale, { es: `Sube ${euros(change, "es")}`, ca: `Puja ${euros(change, "ca")}`, en: `It rises by ${euros(change, "en")}` });
  const lines = [
    L(locale, {
      es: `Un importe de ${a} actualizado con el IPC general anual de ${monthText(m, "es")} (${r}): ${formula(latest.general, spain.updated)}. ${moves(spain.change)}.`,
      ca: `Un import de ${a} actualitzat amb l'IPC general anual de ${monthText(m, "ca")} (${r}): ${formula(latest.general, spain.updated)}. ${moves(spain.change)}.`,
      en: `An amount of ${a} updated with the all-items annual CPI for ${monthText(m, "en")} (${r}): ${formula(latest.general, spain.updated)}. ${moves(spain.change)}.`,
    }),
  ];
  if (catalonia && catalonia.month === m) {
    const cat = updateAmount(amount, catalonia.annual);
    const rc = rate(catalonia.annual, locale);
    lines.push(
      L(locale, {
        es: `Con el IPC de Cataluña del mismo mes (${rc}): ${formula(catalonia.annual, cat.updated)}. ${moves(cat.change)}.`,
        ca: `Amb l'IPC de Catalunya del mateix mes (${rc}): ${formula(catalonia.annual, cat.updated)}. ${moves(cat.change)}.`,
        en: `With Catalonia's CPI for the same month (${rc}): ${formula(catalonia.annual, cat.updated)}. ${moves(cat.change)}.`,
      }),
    );
  }
  return {
    heading: L(locale, { es: "Ejemplo: actualizar un importe con el IPC", ca: "Exemple: actualitzar un import amb l'IPC", en: "Example: updating an amount with the CPI" }),
    lines,
    note: L(locale, {
      es: "Es la cuenta de cualquier actualización con el IPC anual. Un contrato puede fijar otro mes, otro índice o un límite: manda lo que diga el contrato.",
      ca: "És el càlcul de qualsevol actualització amb l'IPC anual. Un contracte pot fixar un altre mes, un altre índex o un límit: mana el que digui el contracte.",
      en: "This is the arithmetic of any update with the annual CPI. A contract may set another month, another index or a cap: what the contract says applies.",
    }),
  };
}
