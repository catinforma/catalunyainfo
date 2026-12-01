import { OWNER } from "@/lib/content/pages/institutional";
import { siteAuthorPath } from "@/lib/content/author";
import { sourcesPolicyLink } from "@/lib/content/sources-policy-link";
import type { Locale } from "@/lib/i18n/config";
import { legalPath } from "@/lib/i18n/routes";
import { dayMonthYear } from "@/lib/programmatic/holidays/format";

/**
 * "Font i mètode / Fuente y método / Source and method": the compact block a
 * calculator or an election page shows next to its result or its data table
 * (PLA-10K task 0.6, 1 Dec 2026). Money and election pages are YMYL in
 * Google's rater guidelines (elections since September 2025), and Google's
 * guidance on automated content asks for the source, the date and who stands
 * behind a figure to be visible. Each page already listed its sources at the
 * foot; this block says the same thing where the reader looks at the number:
 *
 *  - the official source(s) by name, linked;
 *  - the rule the calculation applies, by number (and BOE/DOGC id and date
 *    when the code knows it);
 *  - the day the rules or data were last read, the same constant the page's
 *    byline prints (never a date made up for the block);
 *  - who maintains it (the byline's author, linking his page);
 *  - one honest line of method, the official simulator when one exists, and
 *    the editorial policy and the sources method.
 *
 * Every value comes from the page's own rules module
 * (lib/programmatic/calculators/source-method.ts for the calculators,
 * lib/programmatic/elections/source-method.ts for the elections). A page
 * whose code cites no rule shows no rule row: nothing is filled in here.
 */

type Text = string | Readonly<Record<Locale, string>>;

export interface SourceLink {
  /** The body and the document: "BOE: Real Decreto 897/2017", "INE: IPC". */
  name: Text;
  /** One URL, or one per language when the body publishes editions (ATC, ATV). */
  url: Text;
}

export interface RuleRef {
  /** The rule's official short title: "Real Decreto-ley 7/2026, de 20 de marzo". */
  name: string;
  url: string;
  /** Day the bulletin published it (ISO), when the code records it. */
  published?: string;
}

export type SourceMethodKind = "calculator" | "data" | "election" | "election-guide";

export interface SourceMethodSpec {
  kind: SourceMethodKind;
  /** Official bodies and documents, most important first (at least one). */
  sources: readonly SourceLink[];
  /** The rules applied; empty when the page's code cites none. */
  rules: readonly RuleRef[];
  /** ISO day the rules or data were last read; null when the page tracks none. */
  checkedOn: string | null;
  /** The authority's own calculator or simulator, when the code links one. */
  simulator?: SourceLink | null;
  /** One more sentence of method, specific to the page (live data, regional prices). */
  note?: Readonly<Record<Locale, string>>;
}

export interface SourceMethodLink {
  text: string;
  href: string;
}

export interface SourceMethodView {
  id: string;
  heading: string;
  sources: { label: string; links: SourceMethodLink[] };
  rules: { label: string; items: (SourceMethodLink & { id: string | null; published: string | null })[] } | null;
  checked: { label: string; iso: string; text: string } | null;
  maintainer: { label: string; name: string; href: string };
  method: { label: string; text: string; simulator: { lead: string; link: SourceMethodLink } | null };
  more: SourceMethodLink[];
}

const COPY = {
  ca: {
    heading: "Font i mètode",
    source: "Font oficial",
    sources: "Fonts oficials",
    rule: "Norma",
    rules: "Normes",
    checked: "Comprovat el",
    maintainer: "Qui ho manté",
    method: "Mètode",
    calculator: "Càlcul fet amb els paràmetres oficials de la norma vigent. És orientatiu i no vinculant: l'import que compta és el que fixa l'organisme competent.",
    data: "Xifres tal com les publica l'organisme oficial, sense retocar; els càlculs fets a partir d'elles són orientatius i no vinculants.",
    election: "Xifres dels fitxers oficials, sense retocar; els percentatges els calculem nosaltres a partir d'aquestes xifres. Els resultats amb validesa legal són els que proclamen les juntes electorals.",
    "election-guide": "Cada dada surt de la font oficial citada i es comprova en la data indicada. És informació, no assessorament: el que val és el que publiquen la Junta Electoral i el Ministeri de l'Interior.",
    simulator: "Comprova-ho amb l'eina oficial:",
    editorial: "Política editorial",
  },
  es: {
    heading: "Fuente y método",
    source: "Fuente oficial",
    sources: "Fuentes oficiales",
    rule: "Norma",
    rules: "Normas",
    checked: "Comprobado el",
    maintainer: "Quién lo mantiene",
    method: "Método",
    calculator: "Cálculo hecho con los parámetros oficiales de la norma vigente. Es orientativo y no vinculante: el importe que cuenta es el que fija el organismo competente.",
    data: "Cifras tal como las publica el organismo oficial, sin retocar; los cálculos hechos a partir de ellas son orientativos y no vinculantes.",
    election: "Cifras de los ficheros oficiales, sin retocar; los porcentajes los calculamos nosotros a partir de esas cifras. Los resultados con validez legal son los que proclaman las juntas electorales.",
    "election-guide": "Cada dato sale de la fuente oficial citada y se comprueba en la fecha indicada. Es información, no asesoramiento: lo que vale es lo que publican la Junta Electoral y el Ministerio del Interior.",
    simulator: "Compruébalo con la herramienta oficial:",
    editorial: "Política editorial",
  },
  en: {
    heading: "Source and method",
    source: "Official source",
    sources: "Official sources",
    rule: "Rule",
    rules: "Rules",
    checked: "Last checked",
    maintainer: "Maintained by",
    method: "Method",
    calculator: "Calculated with the official parameters of the rule in force. It is indicative, not binding: the amount that counts is the one the competent authority sets.",
    data: "Figures as the official body publishes them, unaltered; anything calculated from them is indicative, not binding.",
    election: "Figures from the official files, unaltered; we calculate the percentages from those figures. The legally valid results are the ones the electoral boards declare.",
    "election-guide": "Every fact comes from the official source cited and is checked on the date shown. This is information, not advice: what counts is what the electoral board (Junta Electoral) and the Interior Ministry publish.",
    simulator: "Check it with the official tool:",
    editorial: "Editorial policy",
  },
} as const;

/** Heading per language, for tests and for pages that link the block. */
export const SOURCE_METHOD_HEADING: Record<Locale, string> = { ca: COPY.ca.heading, es: COPY.es.heading, en: COPY.en.heading };

/** The block's anchor: `#font-i-metode`, `#fuente-y-metodo`, `#source-and-method`. */
export const SOURCE_METHOD_ID: Record<Locale, string> = { ca: "font-i-metode", es: "fuente-y-metodo", en: "source-and-method" };

const text = (t: Text, locale: Locale): string => (typeof t === "string" ? t : t[locale]);

/** "BOE-A-2026-6544" from a BOE link; null for any other bulletin. */
export function boeIdOf(url: string): string | null {
  return /id=(BOE-[AB]-\d{4}-\d+)/.exec(url)?.[1] ?? null;
}

export function sourceMethodView(spec: SourceMethodSpec, locale: Locale): SourceMethodView {
  const c = COPY[locale];
  const policy = sourcesPolicyLink(locale);
  return {
    id: SOURCE_METHOD_ID[locale],
    heading: c.heading,
    sources: {
      label: spec.sources.length > 1 ? c.sources : c.source,
      links: spec.sources.map((s) => ({ text: text(s.name, locale), href: text(s.url, locale) })),
    },
    rules: spec.rules.length
      ? {
          label: spec.rules.length > 1 ? c.rules : c.rule,
          items: spec.rules.map((r) => ({
            text: r.name,
            href: r.url,
            id: boeIdOf(r.url),
            published: r.published ? dayMonthYear(r.published, locale) : null,
          })),
        }
      : null,
    checked: spec.checkedOn ? { label: c.checked, iso: spec.checkedOn, text: dayMonthYear(spec.checkedOn, locale) } : null,
    maintainer: { label: c.maintainer, name: OWNER.name, href: siteAuthorPath(locale) },
    method: {
      label: c.method,
      text: [c[spec.kind], spec.note?.[locale]].filter(Boolean).join(" "),
      simulator: spec.simulator ? { lead: c.simulator, link: { text: text(spec.simulator.name, locale), href: text(spec.simulator.url, locale) } } : null,
    },
    more: [
      { text: c.editorial, href: legalPath("editorial-policy", locale) },
      { text: policy.label, href: policy.href },
    ],
  };
}

/** The block as plain text, links as "text <href>": what the tests read. */
export function sourceMethodPlainText(view: SourceMethodView): string {
  const link = (l: SourceMethodLink) => `${l.text} <${l.href}>`;
  const lines = [
    view.heading,
    `${view.sources.label}: ${view.sources.links.map(link).join(" · ")}`,
    view.rules
      ? `${view.rules.label}: ${view.rules.items.map((r) => [link(r), r.id, r.published].filter(Boolean).join(", ")).join(" · ")}`
      : null,
    view.checked ? `${view.checked.label}: ${view.checked.text}` : null,
    `${view.maintainer.label}: ${view.maintainer.name} <${view.maintainer.href}>`,
    `${view.method.label}: ${view.method.text}${view.method.simulator ? ` ${view.method.simulator.lead} ${link(view.method.simulator.link)}` : ""}`,
    view.more.map(link).join(" · "),
  ];
  return lines.filter(Boolean).join("\n");
}
