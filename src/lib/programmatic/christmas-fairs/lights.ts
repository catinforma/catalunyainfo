/**
 * The town's Christmas lights switch-on on its Christmas fair page (28 Nov 2026), ca / es / en.
 *
 * Why: Search Console (25-27 Nov vs the 3 days before) shows "encesa llums girona 2026"
 * (pos 10.4), "encesa llums nadal girona 2026" (9.2) and "encendido luces sabadell 2026"
 * (10.2) landing on /ca/fires-de-nadal/girona/ and /es/mercados-navidad/sabadell/, which
 * did not say when the lights went on. The lights family already holds each council's
 * 2026 switch-on, read on the council's own site (content/batch02/christmas-lights-towns.ts):
 * this module only words that row for the fair page. Nothing is added to it here: no time
 * when the council gives none (it says so), no place when it gives none.
 *
 * Clock-free like the rest of the family: the tense comes from the day the page's fairs
 * were last read (`checked`), so a switch-on before that day reads in the past.
 */

import { LIGHTS_TOWNS, type LightsTown, type TownSwitchOn } from "@/lib/content/batch02/christmas-lights-towns";
import { b2href } from "@/lib/content/batch02/shared";
import { caDe } from "@/lib/programmatic/holidays/names";

import { fold } from "./classify";
import { townName } from "./copy";
import { capitalize, fullDate, rangeText } from "./format";
import type { FairsLocale } from "./paths";
import { caEl } from "@/lib/programmatic/holidays/format";

export interface TownLights {
  town: LightsTown;
  slot: TownSwitchOn;
}

/** The town's 2026 switch-on from the lights family, matched by name; null when the council has not published one. */
export function lightsFor(town: { name: string }): TownLights | null {
  const key = fold(town.name);
  const t = LIGHTS_TOWNS.find((l) => fold(l.name) === key);
  return t?.y2026 ? { town: t, slot: t.y2026 } : null;
}

const publisher = (name: string, locale: FairsLocale) =>
  locale === "ca" ? `Ajuntament ${caDe(name)}` : locale === "es" ? `Ayuntamiento de ${townName(name, "es")}` : `${townName(name, "en")} City Council`;

/** "18:00" -> "18 h" / "18.30 h" (ca, es) or "18:00" (en). */
function clock(time: string, locale: FairsLocale): string {
  if (locale === "en") return time;
  const [h, m] = time.split(":");
  return m === "00" ? `${Number(h)} h` : `${Number(h)}.${m} h`;
}

/**
 * "divendres 27 de novembre de 2026 a les 18 h (passeig de la Plaça Major)": the place in brackets as the
 * council names it, so no article has to be guessed in front of it.
 */
function when(slot: TownSwitchOn, locale: FairsLocale): string {
  const day = rangeText(slot.date, slot.date, locale);
  const time = slot.time ? (locale === "ca" ? ` a les ${clock(slot.time, locale)}` : locale === "es" ? ` a las ${clock(slot.time, locale)}` : ` at ${clock(slot.time, locale)}`) : "";
  const place = slot.place ? ` (${locale === "en" ? capitalize(slot.place) : slot.place})` : "";
  return `${day}${time}${place}`;
}

const NO_TIME: Record<FairsLocale, string> = {
  ca: "L'Ajuntament no n'ha publicat l'hora.",
  es: "El Ayuntamiento no ha publicado la hora.",
  en: "The council has not published a time.",
};

const SOURCE: Record<FairsLocale, (who: string, read: string) => string> = {
  ca: (who, read) => `Font: ${who}, llegit ${caEl(read)}.`,
  es: (who, read) => `Fuente: ${who}, leído el ${read}.`,
  en: (who, read) => `Source: ${who}, read on ${read}.`,
};

/** The answer, without Markdown: the same string the visible line and the FAQPage JSON-LD carry. */
export function lightsAnswer(l: TownLights, locale: FairsLocale): string {
  const more = l.slot.more?.[locale];
  return [
    `${capitalize(when(l.slot, locale))}${more ? `; ${more}` : ""}.`,
    l.slot.time ? null : NO_TIME[locale],
    SOURCE[locale](publisher(l.town.name, locale), fullDate(l.slot.read, locale)),
  ]
    .filter(Boolean)
    .join(" ");
}

const LABEL: Record<FairsLocale, (town: string) => string> = {
  ca: (town) => `Encesa de llums de Nadal 2026 ${caDe(town)}`,
  es: (town) => `Encendido de luces de Navidad 2026 en ${townName(town, "es")}`,
  en: (town) => `Christmas lights switch-on 2026 in ${townName(town, "en")}`,
};

const ALL: Record<FairsLocale, string> = {
  ca: "Totes les enceses de llums de Nadal",
  es: "Todos los encendidos de luces de Navidad",
  en: "Every Christmas lights switch-on",
};

/** The line under the key facts: label, answer and the lights page. Markdown (bold, one link). */
export function lightsLine(town: { name: string }, locale: FairsLocale): string | null {
  const l = lightsFor(town);
  if (!l) return null;
  return `**${LABEL[locale](town.name)}:** ${lightsAnswer(l, locale)} [${ALL[locale]}](${b2href("christmasLights", locale)}).`;
}

/** The FAQ question in the searchers' words ("encesa llums nadal girona 2026"), past once the switch-on is before `checked`. */
export function lightsQuestion(town: { name: string }, slot: Pick<TownSwitchOn, "date">, checked: string, locale: FairsLocale): string {
  const past = slot.date < checked;
  if (locale === "ca") return past ? `Quan va ser l'encesa de llums de Nadal ${caDe(town.name)} el 2026?` : `Quan és l'encesa de llums de Nadal ${caDe(town.name)} el 2026?`;
  const es = townName(town.name, "es");
  if (locale === "es") return past ? `¿Cuándo fue el encendido de luces de Navidad en ${es} en 2026?` : `¿Cuándo es el encendido de luces de Navidad en ${es} en 2026?`;
  const en = townName(town.name, "en");
  return past ? `When were the Christmas lights switched on in ${en} in 2026?` : `When are the Christmas lights switched on in ${en} in 2026?`;
}

export function lightsFaq(town: { name: string }, checked: string, locale: FairsLocale): { question: string; answer: string } | null {
  const l = lightsFor(town);
  return l ? { question: lightsQuestion(town, l.slot, checked, locale), answer: lightsAnswer(l, locale) } : null;
}
