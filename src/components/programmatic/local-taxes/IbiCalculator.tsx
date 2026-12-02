"use client";

import { useId, useState } from "react";

import { useCalculatorUse } from "@/lib/analytics/use-calculator-use";
import { parseAmount } from "@/lib/programmatic/employment/paths";
import { CALC_WORDS, money, rateText } from "@/lib/programmatic/local-taxes/copy";
import { EXAMPLE_BASE, ibiQuota } from "@/lib/programmatic/local-taxes/engine";
import type { CalcTown } from "@/lib/programmatic/local-taxes/page";
import type { LtLocale } from "@/lib/programmatic/local-taxes/types";

/**
 * The IBI of one property: town (its 2026 urban rate, Hisenda or the
 * ordinance) and base liquidable in, cuota íntegra out (art. 71.1 TRLRHL),
 * with the same base at Catalonia's mean rate for comparison. Server-rendered
 * on the page's town and 100.000 €, so it answers without JavaScript. Reports
 * `calculator_use` as "local-taxes" (track() sends nothing without analytics permission).
 */
export function IbiCalculator({ locale, towns, initialSlug, cataloniaMean }: { locale: LtLocale; towns: CalcTown[]; initialSlug: string; cataloniaMean: number }) {
  const t = CALC_WORDS[locale];
  const id = useId();
  const [slug, setSlug] = useState(initialSlug);
  const [base, setBase] = useState(String(EXAMPLE_BASE));
  const town = towns.find((x) => x.slug === slug) ?? towns[0]!;
  const value = parseAmount(base);
  const quota = ibiQuota(value, town.urban);
  const mean = ibiQuota(value, cataloniaMean);
  const result = quota === null ? { status: "invalid" as const } : { status: "ok" as const, slug, quota };
  const calcUse = useCalculatorUse("local-taxes", locale, result);

  return (
    <section className="ci-calc" {...calcUse} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="ci-calc-title">
        {t.title}
      </h2>
      <p className="ci-calc-intro">{t.intro}</p>
      <noscript>
        <p className="ci-calc-note">{t.noscript}</p>
      </noscript>
      <div className="ci-calc-inputs">
        <p className="ci-calc-row">
          <label htmlFor={`${id}-town`}>{t.town}</label>
          <select id={`${id}-town`} className="ci-field" value={slug} onChange={(e) => setSlug(e.target.value)}>
            {towns.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.name}
              </option>
            ))}
          </select>
        </p>
        <p className="ci-calc-row">
          <label htmlFor={`${id}-base`}>{t.base}</label>
          <span className="ci-calc-number">
            <input
              id={`${id}-base`}
              className="ci-field"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={base}
              onChange={(e) => setBase(e.target.value)}
              aria-describedby={`${id}-base-hint`}
            />
            <span className="ci-calc-suffix">€</span>
          </span>
          <span id={`${id}-base-hint`} className="ci-calc-note">
            {t.baseHint}
          </span>
        </p>
      </div>
      <div aria-live="polite">
        {quota === null ? (
          <p role="alert">{t.invalid}</p>
        ) : (
          <>
            <dl className="ci-calc-results">
              <div className="ci-calc-total">
                <dt>{t.result}</dt>
                <dd>{money(quota, locale)}</dd>
              </div>
              <div>
                <dt>{t.rateLine(rateText(town.urban, locale))}</dt>
                <dd>{town.name}</dd>
              </div>
            </dl>
            {mean !== null ? <p className="ci-calc-note">{t.compare(rateText(cataloniaMean, locale), money(mean, locale))}</p> : null}
            <p className="ci-calc-note">{t.note}</p>
          </>
        )}
      </div>
    </section>
  );
}
