/**
 * URLs of the recycling-centre family (PLA-10K 13.2 pilot B, 1 Dec 2026). No
 * data here, so another family's town page can link a town without pulling
 * the snapshot into its bundle.
 *
 *   ca  /ca/deixalleries/              hub: the 50 towns
 *       /ca/deixalleries/<municipi>/   one town (slug = the holiday pages' slug)
 *   es  /es/deixalleries/ …            the same, in Spanish
 *   en  /en/recycling-centres/ …       the same, in English
 *
 * Spanish keeps "deixalleries": in Catalonia people search the Catalan word
 * in Spanish too (Google Trends ES-CT, 12 months to 29 Nov 2026: "deixalleria"
 * 61, "punto limpio" 1, "deixalleria horario" 5; "punto limpio" queries are
 * "punto limpio barcelona" and "cerca de mi"). The Spanish pages name
 * "punto limpio" in their H1 and lead. One route folder (`deixalleries`)
 * serves ca and es; `recycling-centres` serves en; any other locale 404s.
 */

import { caA, caDe, esName } from "@/lib/programmatic/holidays/names";

import type { RcLocale } from "./types";

export const RC_LOCALES: readonly RcLocale[] = ["ca", "es", "en"];

export const RC_ROUTE: Record<RcLocale, string> = { ca: "deixalleries", es: "deixalleries", en: "recycling-centres" };

/** The 50 pilot towns, as slugs, largest first (the snapshot's `pilot` must hold the same; a test checks). */
export const RC_TOWN_SLUGS = [
  "barcelona", "l-hospitalet-de-llobregat", "terrassa", "badalona", "sabadell", "lleida", "tarragona", "mataro", "santa-coloma-de-gramenet", "reus",
  "girona", "sant-cugat-del-valles", "cornella-de-llobregat", "sant-boi-de-llobregat", "rubi", "manresa", "vilanova-i-la-geltru", "castelldefels", "viladecans", "el-prat-de-llobregat",
  "granollers", "mollet-del-valles", "vic", "figueres", "gava", "sant-feliu-de-llobregat", "lloret-de-mar", "blanes", "vilafranca-del-penedes", "igualada",
  "ripollet", "olot", "sant-adria-de-besos", "montcada-i-reixac", "cambrils", "tortosa", "sant-joan-despi", "salt", "sitges", "salou",
  "sant-vicenc-dels-horts", "molins-de-rei", "sant-andreu-de-la-barca", "santa-perpetua-de-mogoda", "valls", "castellar-del-valles", "olesa-de-montserrat", "palafrugell", "vila-seca", "sant-feliu-de-guixols",
] as const;

const SLUGS: ReadonlySet<string> = new Set(RC_TOWN_SLUGS);

export function hasRecyclingPage(slug: string): boolean {
  return SLUGS.has(slug);
}

export function rcHubPath(locale: RcLocale): string {
  return `/${locale}/${RC_ROUTE[locale]}/`;
}

export function rcTownPath(locale: RcLocale, slug: string): string {
  return `/${locale}/${RC_ROUTE[locale]}/${slug}/`;
}

export function rcHubTranslations(): Record<RcLocale, string> {
  return { ca: rcHubPath("ca"), es: rcHubPath("es"), en: rcHubPath("en") };
}

export function rcTownTranslations(slug: string): Record<RcLocale, string> {
  return { ca: rcTownPath("ca", slug), es: rcTownPath("es", slug), en: rcTownPath("en", slug) };
}

/** The link label other families' town pages use (town hub): the target's subject, in the reader's language. */
export function rcTownLinkLabel(name: string, locale: RcLocale): string {
  if (locale === "ca") return `Deixalleria ${caDe(name)}: horari i si obre avui`;
  if (locale === "es") return `Deixalleria (punto limpio) de ${esName(name)}: horario y si abre hoy`;
  return `${esName(name)} recycling centre: opening hours today`;
}

/** "a Mataró", used by the hub's town list in running text. */
export const rcIn = (name: string, locale: RcLocale) => (locale === "ca" ? caA(name) : locale === "es" ? `en ${esName(name)}` : `in ${esName(name)}`);
