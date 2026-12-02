/**
 * Structured data of the municipal-taxes pages (schema skill, 2 Dec 2026):
 * BreadcrumbList (routes.tsx) and a WebApplication for the IBI calculator the
 * hub and every town page carry. No Dataset: its `license` would have to be
 * Hisenda's reuse notice, which could not be read from the server on 2 Dec
 * 2026 (data.ts). No FAQPage (Google dropped FAQ rich results in May 2026).
 */

import { ORGANIZATION_ID } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/site";

import { CALC_WORDS, townName } from "./copy";
import { ltHubPath, ltTownPath } from "./paths";
import type { LtLocale, TownTaxes } from "./types";

export function ltAppSchema(locale: LtLocale, town: TownTaxes | null): Record<string, unknown> {
  const url = absoluteUrl(town ? ltTownPath(locale, town.slug) : ltHubPath(locale));
  return {
    "@type": "WebApplication",
    "@id": `${url}#calculadora`,
    name: town ? `${CALC_WORDS[locale].title}: ${townName(town, locale)}` : CALC_WORDS[locale].title,
    url,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    inLanguage: locale,
    isAccessibleForFree: true,
    publisher: { "@id": ORGANIZATION_ID },
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    description: CALC_WORDS[locale].intro,
  };
}
