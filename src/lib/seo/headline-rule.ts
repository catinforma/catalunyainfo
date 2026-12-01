import type { Locale } from "@/lib/i18n/config";
import { REGION_NAME, REGIONS } from "@/lib/programmatic/holidays/boe-2027";
import { municipalities } from "@/lib/programmatic/holidays/data";
import { CITIES } from "@/lib/programmatic/spain-2027/cities";

/**
 * The headline rule of the news section (plan 15.4, 1 Dec 2026): literal
 * headlines, no exaggeration.
 *
 * Google, "Discover and your website" (read 1 Dec 2026, last updated
 * 2026-12-01): "Use page titles and headlines that capture the essence of the
 * content" and "Avoid clickbait and similar tactics to artificially inflate
 * engagement by using misleading or exaggerated details in preview content
 * (title, snippets, or images)".
 *
 * A headline of a news piece (type `news`, /ca/actualitat/, /es/actualidad/,
 * /en/news/) passes when:
 *  1. it has no exclamation mark (`!` or `¡`);
 *  2. it has none of the hype words below (each language checks all three
 *     lists: a Spanish word in a Catalan headline is as bad);
 *  3. it names the date ("15 de desembre", "December 15", "15/12") or a place
 *     (Catalonia, Spain, a region, a Catalan municipality, a Spanish city of
 *     the 2027 calendar): a reader must know when or where from the headline
 *     alone.
 *
 * tests/headline-rule.test.ts runs it on every piece in the repo
 * (strike-news.ts) and lib/seo/news-section.ts counts only pieces that pass
 * when it decides whether the section index may be indexed.
 */

export type HeadlineProblem = "exclamation" | "hype" | "no-date-or-place";

export interface HeadlineCheck {
  ok: boolean;
  problems: HeadlineProblem[];
  /** The hype words found, lowercased. */
  hype: string[];
}

/** Hype words and phrases, matched as whole words, case-insensitively. */
export const HYPE_WORDS: Record<Locale, readonly string[]> = {
  ca: [
    "increïble", "increïbles", "sorprenent", "sorprenents", "impactant", "impactants", "brutal", "brutals",
    "no et creuràs", "no creuràs", "el que ningú", "això és el que", "mai abans", "atenció", "ull amb", "última hora",
    "bomba", "escàndol", "secret", "secrets", "truc", "trucs", "polèmica", "caos", "col·lapse", "infern",
    "t'expliquem", "descobreix", "has de saber", "imprescindible",
  ],
  es: [
    "increíble", "increíbles", "sorprendente", "sorprendentes", "impactante", "impactantes", "brutal", "brutales",
    "no creerás", "no te lo vas a creer", "lo que nadie", "esto es lo que", "nunca antes", "atención", "ojo", "última hora",
    "bombazo", "escándalo", "secreto", "secretos", "truco", "trucos", "polémica", "caos", "colapso", "infierno",
    "te contamos", "descubre", "tienes que saber", "imprescindible",
  ],
  en: [
    "incredible", "unbelievable", "shocking", "amazing", "stunning", "jaw-dropping", "brutal",
    "you won't believe", "what nobody", "this is why", "here's why", "here is why", "never before", "breaking",
    "bombshell", "scandal", "secret", "secrets", "trick", "tricks", "chaos", "meltdown", "nightmare",
    "must-see", "must-know", "you need to know",
  ],
};

const MONTHS: Record<Locale, readonly string[]> = {
  ca: ["gener", "febrer", "març", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  en: ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
};

const DAY = "(?:[1-9]|[12]\\d|3[01])";
const ALL_MONTHS = [...new Set(Object.values(MONTHS).flat())].join("|");
// "15 de desembre", "1 d'abril", "15 diciembre", "15th of December", "December 15", "15/12", "15.12.2026".
const DATE_PATTERNS: readonly RegExp[] = [
  new RegExp(`(?<![\\p{L}\\d])${DAY}(?:st|nd|rd|th)?\\s+(?:(?:de|of)\\s+|d['’])?(?:${ALL_MONTHS})(?![\\p{L}])`, "iu"),
  new RegExp(`(?<![\\p{L}])(?:${ALL_MONTHS})\\s+${DAY}(?![\\p{L}\\d])`, "iu"),
  new RegExp(`(?<![\\p{L}\\d])${DAY}[/.]${"(?:0?[1-9]|1[0-2])"}(?:[/.]\\d{2,4})?(?![\\p{L}\\d])`, "u"),
];

/** "l'Hospitalet de Llobregat" -> "Hospitalet de Llobregat"; "the Basque Country" -> "Basque Country". */
function withoutArticle(name: string): string {
  return name.replace(/^(?:l['’]|el |la |les |els |the )/iu, "");
}

const FIXED_PLACES = [
  "Catalunya", "Cataluña", "Catalonia", "Espanya", "España", "Spain", "Pirineu", "Pirineo", "Pyrenees", "Aran",
  "Àrea Metropolitana", "Área Metropolitana", "Costa Brava", "Costa Daurada", "Maresme", "Vallès", "Baix Llobregat",
];

let placesCache: readonly string[] | null = null;

/** Place names, longest first so "Sant Cugat del Vallès" is tried before "Vallès". */
export function placeNames(): readonly string[] {
  if (placesCache) return placesCache;
  const names = new Set<string>(FIXED_PLACES);
  for (const region of REGIONS) for (const name of Object.values(REGION_NAME[region])) names.add(withoutArticle(name));
  for (const m of municipalities()) names.add(withoutArticle(m.name));
  for (const c of CITIES) {
    names.add(c.name);
    if (c.short) names.add(c.short);
  }
  placesCache = [...names].filter((n) => n.length >= 3).sort((a, b) => b.length - a.length);
  return placesCache;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

let placeRegExp: RegExp | null = null;

/** The place a headline names, matched case-sensitively as whole words; null when none. One alternation, built once. */
export function namedPlace(headline: string): string | null {
  placeRegExp ??= new RegExp(`(?<![\\p{L}\\d])(?:${placeNames().map(escapeRegExp).join("|")})(?![\\p{L}\\d])`, "u");
  return placeRegExp.exec(headline)?.[0] ?? null;
}

export function namesDate(headline: string): boolean {
  return DATE_PATTERNS.some((pattern) => pattern.test(headline));
}

const HYPE_PATTERNS: readonly [string, RegExp][] = [...new Set(Object.values(HYPE_WORDS).flat())].map((word) => [
  word,
  new RegExp(`(?<![\\p{L}\\d])${escapeRegExp(word)}(?![\\p{L}\\d])`, "u"),
]);

export function hypeWords(headline: string): string[] {
  const lower = headline.toLowerCase().replace(/’/g, "'");
  return HYPE_PATTERNS.filter(([, pattern]) => pattern.test(lower)).map(([word]) => word);
}

export function checkHeadline(headline: string): HeadlineCheck {
  const problems: HeadlineProblem[] = [];
  if (/[!¡]/u.test(headline)) problems.push("exclamation");
  const hype = hypeWords(headline);
  if (hype.length > 0) problems.push("hype");
  if (!namesDate(headline) && namedPlace(headline) === null) problems.push("no-date-or-place");
  return { ok: problems.length === 0, problems, hype };
}
