/**
 * What the Christmas fair pages' fact tables and FAQs read, joined to the
 * family's data (25 Nov 2026). The pages and their JSON-LD both call these,
 * so the structured data is the visible text. Server only, pure.
 */

import type { Block } from "@/lib/content/blocks";
import { faqSchema } from "@/lib/seo/jsonld";

import { caDe } from "@/lib/programmatic/holidays/names";

import { SEASON_YEAR } from "./classify";
import { fairShortName, townName } from "./copy";
import { FAIRS, SNAPSHOT, familyLastChecked, hasEnglish, lastChecked, linesFor, townByIne, townBySlug, towns, type Town } from "./data";
import { datesAnswer, factsCopy, hoursAnswer, hubFaq, hubRow, listName, townFaq, type FactsContext, type FaqItem, type HubRow } from "./facts";
import { lightsFaq } from "./lights";
import type { FairsLocale } from "./paths";
import type { Fair } from "./types";

/**
 * The most searched fairs (Search Console, 28 days to 25 Nov 2026: the town
 * pages with most impressions and clicks, plus the towns with an English
 * page): the hub's fact table lists these towns' fairs. In English, only the
 * towns that have an English page.
 */
export const TOP_SLUGS: readonly string[] = ["barcelona", "girona", "vic", "tarragona", "olot", "canyelles", "espinelves", "caldes-de-montbui", "cardedeu"];
/** The towns the hub's FAQ answers one question each for (the four with an English page). */
export const FAQ_SLUGS: readonly string[] = ["barcelona", "girona", "vic", "tarragona"];

/** What the fact table and the FAQ read besides the fairs: the town's stations and the day the calendar was read. */
export function factsContextFor(town: Town): FactsContext {
  return { lines: linesFor(town), calendarReadOn: SNAPSHOT.readOn };
}

/**
 * Towns with several fairs where one is what people search by name: town INE -> that fair's id. It leads the
 * body (key facts, cards, the FAQ's answers) and gets a question of its own, first in the FAQ. Barcelona (GSC,
 * 28 days to 27 Nov 2026): "fira santa llucia barcelona 2026" 197 + 242 impressions on the ca/es pages at
 * position 8.9-10.3, "fira de santa llucia barcelona 2026" 124 + 141, "fira santa llúcia barcelona 2026" and
 * "mercat santa llucia barcelona 2026" ~100 each, and no query naming the Sagrada Família or the port fair in
 * the top 30. The H1, lead, title and description are not touched (they keep their own order and holds).
 */
export const FEATURED_FAIRS: Readonly<Record<string, string>> = { "08019": "agenda:2026110300020" };

/** The town's fairs in body order: the featured one first, the rest in date order. */
export function bodyFairs<T extends Pick<Town, "ine" | "fairs">>(town: T): T["fairs"] {
  const id = FEATURED_FAIRS[town.ine];
  const lead = id ? town.fairs.find((f) => f.id === id) : undefined;
  return lead ? [lead, ...town.fairs.filter((f) => f !== lead)] : town.fairs;
}

/**
 * More fairs searched by name that get a question of their own, after the featured one (town INE -> fair ids).
 * Barcelona's Fira de Reis (4 Dec 2026, worker 46A): "fira de reis barcelona 2026" / "feria de reyes gran via";
 * its Spanish question uses the Spanish name ("Feria de Reyes").
 */
export const NAMED_FAQ_FAIRS: Readonly<Record<string, readonly string[]>> = { "08019": ["org:barcelona-fira-de-reis"] };

/** "Quan és la Fira de Santa Llúcia de Barcelona el 2026?": the featured fair's own question, answered with its days, place, hours and sources. */
function featuredFaq(town: Town, fair: Fair, ctx: FactsContext, locale: FairsLocale, ownSpanishName = false): FaqItem {
  const name = ownSpanishName && locale === "es" ? fairShortName(fair, "es") : listName(fair, locale);
  const fem = /^(fira|festa|feria|fiesta)\b/i.test(name);
  const question =
    locale === "ca"
      ? `Quan és ${fem ? "la" : "el"} ${name} ${caDe(town.name)} el ${SEASON_YEAR}?`
      : locale === "es"
        ? `¿Cuándo es ${fem ? "la" : "el"} ${name} de ${townName(town.name, "es")} en ${SEASON_YEAR}?`
        : `When is the ${name} in ${townName(town.name, "en")} in ${SEASON_YEAR}?`;
  const hours = hoursAnswer([fair], locale, false);
  return { question, answer: [datesAnswer([fair], ctx, locale), hours ? `${factsCopy(locale).labels.hours}: ${hours}` : null].filter(Boolean).join(" ") };
}

/**
 * The town's FAQ (empty when fewer than two questions can be answered): shown on the page and carried by its
 * FAQPage JSON-LD. 28 Nov 2026: the featured fair's question first (FEATURED_FAIRS) and, last, the town's
 * Christmas lights switch-on when its council has published it (lights.ts).
 */
export function townFaqFor(town: Town, locale: FairsLocale): FaqItem[] {
  const ctx = factsContextFor(town);
  const fairs = bodyFairs(town);
  const base = townFaq({ ...town, fairs }, ctx, locale);
  if (base.length === 0) return [];
  const featured = fairs.length > 1 && FEATURED_FAIRS[town.ine] === fairs[0]!.id ? featuredFaq(town, fairs[0]!, ctx, locale) : null;
  // A town whose fair data answers only the dates question keeps no FAQ (townFaq's rule), with or without the lights.
  const lights = lightsFaq(town, lastChecked(town), locale);
  const named = (NAMED_FAQ_FAIRS[town.ine] ?? []).flatMap((id) => {
    const fair = fairs.find((f) => f.id === id);
    return fair ? [featuredFaq(town, fair, ctx, locale, true)] : [];
  });
  return [...(featured ? [featured] : []), ...named, ...base, ...(lights ? [lights] : [])];
}

function topTowns(slugs: readonly string[], locale: FairsLocale): Town[] {
  return slugs.map((s) => townBySlug(s)).filter((t): t is Town => t !== null && (locale !== "en" || hasEnglish(t)));
}

/** One row per fair of the top towns, in date order. */
export function hubTopRows(locale: FairsLocale): HubRow[] {
  return topTowns(TOP_SLUGS, locale)
    .flatMap((town) => town.fairs.map((f) => hubRow(f, town.name, town.slug, locale)))
    .sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name, locale));
}

/** The hub's FAQ (see `hubFaq`): empty when fewer than two questions can be answered. */
export function hubFaqItems(locale: FairsLocale): FaqItem[] {
  return hubFaq(
    FAIRS,
    towns().length,
    // In body order (FEATURED_FAIRS), so the hub's answer is the town page's own.
    topTowns(FAQ_SLUGS, locale).map((town) => ({ town: { ...town, fairs: bodyFairs(town) }, ctx: factsContextFor(town) })),
    familyLastChecked(),
    locale,
    (f) => townByIne(f.ine)?.name ?? "",
  );
}

/** FAQPage JSON-LD from the same items the page shows (null when the page has no FAQ). */
export function faqNode(items: readonly FaqItem[]) {
  return items.length > 0 ? faqSchema([{ type: "faq", items: [...items] } as Block]) : null;
}
