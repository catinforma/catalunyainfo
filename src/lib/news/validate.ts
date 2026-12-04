import type { Locale } from "@/lib/i18n/config";
import { SECTION_SEGMENTS } from "@/lib/i18n/routes";
import { servableCrop } from "@/lib/seo/discover-images";
import { checkHeadline, hypeWords } from "@/lib/seo/headline-rule";

import { allowedBodyLink, draftFingerprint, inlineLinks, markdownToBlocks, newsHref } from "./article";
import {
  NEWS_ID_PATTERN,
  NEWS_LIMITS,
  NEWS_SLUG_PATTERN,
  draftEdition,
  draftImageKey,
  draftLocales,
  newsDraftSchema,
  normalisePath,
  type NewsDraft,
} from "./draft";
import { HUB_LABEL } from "./hub-line";
import { ledgerItem, type Ledger } from "./ledger";
import { isOfficialSourceUrl } from "./official-hosts";

/**
 * `news:check` and the publish endpoint run the same checks (lot 38A):
 * the schema, the headline rule (lib/seo/headline-rule.ts), the lengths
 * Google shows, the slugs (free, and never changed after publication), the
 * hubs (they exist), the image (a licensed 16:9 crop at least 1,200 px wide),
 * at least one official source with its quote and read date, no exclamation
 * marks, emoji or hype words, and the correction rule (an edit after
 * publication needs a correction note).
 *
 * The checks that need the network or the database come in as `deps`, so
 * the tests run without either and the CLI can run offline (those checks
 * then become warnings).
 */

export type PathState = "free" | "taken" | "unknown";

export interface CheckDeps {
  now: Date;
  ledger: Ledger;
  /** The id the draft must have (the file's name without .json). */
  expectedId?: string;
  /** The other drafts in the directory, for slug collisions and the photograph reuse check. */
  otherDrafts?: { id: string; hrefs: Partial<Record<Locale, string>>; image?: string | null }[];
  /** Whether a hub page answers 200; null when it cannot be told (offline). */
  hubExists?: (path: string) => Promise<boolean | null>;
  /** Whether a piece URL is already used by another page; "unknown" offline. */
  pathState?: (locale: Locale, href: string) => Promise<PathState>;
}

export type PublishKind = "new" | "unchanged" | "correction" | "withdrawn";

export interface CheckResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  draft: NewsDraft | null;
  /** What a publish would do now. */
  kind: PublishKind | null;
}

const EMOJI = /\p{Extended_Pictographic}/u;
const SHOUT = /(?<![\p{L}\d])\p{Lu}{5,}(?![\p{L}\d])/u;
/** Abbreviations that are written in capitals and are not shouting. */
const ACRONYMS = new Set(["RENFE", "ADIF", "AEMET", "DOGC", "BOPB", "CNMC", "CNMV", "IRPF", "IPREM", "SEPE", "ENAIRE", "INSS", "UNESCO", "OSAKIDETZA"]);

function lengthCheck(errors: string[], label: string, value: string, min: number, max: number) {
  const n = [...value].length;
  if (n < min) errors.push(`${label}: ${n} characters, at least ${min}`);
  if (n > max) errors.push(`${label}: ${n} characters, at most ${max}`);
}

function readAtInstant(readAt: string): number {
  return /^\d{4}-\d{2}-\d{2}$/.test(readAt) ? Date.parse(`${readAt}T00:00:00+01:00`) : Date.parse(readAt);
}

/** How long a photograph stays "taken" by a piece: the hub line's window (a week). */
export const PHOTO_REUSE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The other pieces that use the same photograph: published in the last 7 days
 * (ledger), or drafts not published yet. Pieces published earlier, withdrawn
 * ones and this piece itself do not count. (4 Dec 2026, lot 46C: one Barcelona
 * Christmas-lights photograph illustrated three pieces of the same two days,
 * the Marató among them.)
 */
export function photoReuse(id: string, key: string, deps: Pick<CheckDeps, "now" | "ledger" | "otherDrafts">): string[] {
  const since = deps.now.getTime() - PHOTO_REUSE_WINDOW_MS;
  const recent = (itemId: string) => {
    const item = ledgerItem(deps.ledger, itemId);
    if (!item) return null;
    return !item.withdrawnAt && Date.parse(item.publishedAt) >= since;
  };
  const out = new Set<string>();
  for (const item of deps.ledger.items) {
    if (item.id !== id && item.image === key && recent(item.id)) out.add(item.id);
  }
  for (const other of deps.otherDrafts ?? []) {
    if (other.id === id || !other.image || draftImageKey(other.image) !== key) continue;
    const state = recent(other.id);
    if (state === null || state) out.add(other.id);
  }
  return [...out].sort();
}

export async function checkDraft(raw: unknown, deps: CheckDeps): Promise<CheckResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  const parsed = newsDraftSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) errors.push(`schema: ${issue.path.join(".") || "(root)"}: ${issue.message}`);
    return { ok: false, errors, warnings, draft: null, kind: null };
  }
  const draft = parsed.data;

  /* ---- id ---------------------------------------------------------------- */
  if (!NEWS_ID_PATTERN.test(draft.id) || draft.id.length > NEWS_LIMITS.idMax) {
    errors.push(`id "${draft.id}": lowercase letters, digits and single hyphens, at most ${NEWS_LIMITS.idMax} characters`);
  }
  if (deps.expectedId !== undefined && deps.expectedId !== draft.id) errors.push(`id "${draft.id}" must match the file name "${deps.expectedId}.json"`);

  const previous = ledgerItem(deps.ledger, draft.id);
  const locales = draftLocales(draft);

  /* ---- editions ---------------------------------------------------------- */
  for (const locale of locales) {
    const edition = draftEdition(draft, locale);
    if (!edition) continue;
    const at = (field: string) => `${locale}.${field}`;

    for (const [field, value] of [["title", edition.title], ["seoTitle", edition.seoTitle]] as const) {
      const headline = checkHeadline(value);
      if (!headline.ok) {
        const why = headline.problems
          .map((p) => (p === "hype" ? `hype words (${headline.hype.join(", ")})` : p === "exclamation" ? "exclamation mark" : "no date or place"))
          .join("; ");
        errors.push(`${at(field)} fails the headline rule: ${why}: "${value}"`);
      }
    }
    lengthCheck(errors, at("title"), edition.title, 20, NEWS_LIMITS.titleMax);
    lengthCheck(errors, at("seoTitle"), edition.seoTitle, 20, NEWS_LIMITS.seoTitleMax);
    lengthCheck(errors, at("description"), edition.description, NEWS_LIMITS.descriptionMin, NEWS_LIMITS.descriptionMax);
    lengthCheck(errors, at("lead"), edition.lead, NEWS_LIMITS.leadMin, NEWS_LIMITS.leadMax);
    lengthCheck(errors, at("body"), edition.body, NEWS_LIMITS.bodyMin, NEWS_LIMITS.bodyMax);

    for (const [field, value] of Object.entries(edition)) {
      if (field === "slug") continue;
      if (/[!¡]/u.test(value)) errors.push(`${at(field)}: no exclamation marks`);
      if (EMOJI.test(value)) errors.push(`${at(field)}: no emoji`);
      const shout = SHOUT.exec(value)?.[0];
      if (shout && !ACRONYMS.has(shout)) warnings.push(`${at(field)}: "${shout}" in capitals reads as shouting (fine if it is an acronym)`);
    }
    for (const [field, value] of [["description", edition.description], ["lead", edition.lead]] as const) {
      const hype = hypeWords(value);
      if (hype.length > 0) errors.push(`${at(field)}: hype words (${hype.join(", ")})`);
    }
    if (edition.title.trim() === edition.lead.trim()) errors.push(`${at("lead")}: repeats the title; the lead answers what, who, when`);

    const body = markdownToBlocks(edition.body);
    for (const problem of body.problems) errors.push(`${at("body")}: ${problem}`);
    for (const href of [...inlineLinks(edition.body), ...inlineLinks(edition.lead)]) {
      if (!allowedBodyLink(href, locale)) errors.push(`${at("body")}: link ${href} is neither a /${locale}/ page nor an official source`);
    }

    /* ---- slug ---- */
    if (!NEWS_SLUG_PATTERN.test(edition.slug) || edition.slug.length > NEWS_LIMITS.slugMax) {
      errors.push(`${at("slug")} "${edition.slug}": lowercase letters, digits and single hyphens, at most ${NEWS_LIMITS.slugMax} characters`);
      continue;
    }
    const href = newsHref(locale, edition.slug);
    const publishedHref = previous?.hrefs[locale];
    if (publishedHref && publishedHref !== href) {
      errors.push(`${at("slug")}: the piece is live at ${publishedHref}; a slug never changes after publication`);
    }
    for (const other of deps.ledger.items) {
      if (other.id !== draft.id && other.hrefs[locale] === href) errors.push(`${at("slug")}: ${href} is already the piece "${other.id}"`);
    }
    for (const other of deps.otherDrafts ?? []) {
      if (other.id !== draft.id && other.hrefs[locale] === href) errors.push(`${at("slug")}: ${href} is also the draft "${other.id}"`);
    }
    if (!publishedHref && deps.pathState) {
      const state = await deps.pathState(locale, href);
      if (state === "taken") errors.push(`${at("slug")}: ${href} already exists on the site`);
      if (state === "unknown") warnings.push(`${at("slug")}: could not check that ${href} is free`);
    }
  }

  /* ---- hubs -------------------------------------------------------------- */
  for (const locale of ["ca", "es", "en"] as const) {
    const hub = draft.hub[locale];
    const hasEdition = Boolean(draftEdition(draft, locale));
    if (!hub) {
      if (hasEdition) errors.push(`hub.${locale}: the ${locale} edition needs a ${locale} hub`);
      continue;
    }
    if (!hasEdition) {
      warnings.push(`hub.${locale}: there is no ${locale} edition; the hub is not used`);
      continue;
    }
    const path = normalisePath(hub);
    if (!path.startsWith(`/${locale}/`)) errors.push(`hub.${locale} "${hub}" must be a /${locale}/ page`);
    if (path.startsWith(`/${locale}/${SECTION_SEGMENTS.news[locale]}`)) errors.push(`hub.${locale} "${hub}" is a news page; the hub is the evergreen page the piece belongs to`);
    if (/^https?:/.test(hub)) errors.push(`hub.${locale} "${hub}": an internal path, not a URL`);
    if (deps.hubExists) {
      const exists = await deps.hubExists(`${path}/`);
      if (exists === false) errors.push(`hub.${locale}: ${path}/ does not answer 200`);
      if (exists === null) warnings.push(`hub.${locale}: could not check that ${path}/ exists`);
    }
  }

  /* ---- image ------------------------------------------------------------- */
  const key = draftImageKey(draft.image);
  if (!key) {
    errors.push(`image "${draft.image}": write it as /img/16x9/<key>.jpg, <key> from src/lib/content/images.ts`);
  } else {
    const crop = servableCrop("16x9", `${key}.jpg`);
    if (!crop) errors.push(`image "${draft.image}": not a licensed manifest photograph with a 16:9 crop at least 1,200 px wide`);
    for (const other of photoReuse(draft.id, key, deps)) {
      warnings.push(
        `image "${draft.image}": also the photograph of "${other}"; Discover shows them side by side. Pick a photograph of this piece's own subject (NEWS_RUNBOOK.md, "Photograph")`,
      );
    }
  }
  for (const locale of locales) {
    if (!draft.hubLabel?.[locale]) warnings.push(`hubLabel.${locale}: missing; the hub links read "${HUB_LABEL[locale]}" instead of the hub's name`);
  }

  /* ---- sources ----------------------------------------------------------- */
  if (!draft.sources.some((source) => isOfficialSourceUrl(source.url))) {
    errors.push("sources: at least one must be an official https page (src/lib/news/official-hosts.ts)");
  }
  draft.sources.forEach((source, index) => {
    const at = `sources[${index}]`;
    if (!source.url.startsWith("https://")) errors.push(`${at}.url: https only`);
    if (!isOfficialSourceUrl(source.url)) warnings.push(`${at}.url: ${new URL(source.url).hostname} is not on the official list`);
    lengthCheck(errors, `${at}.quote`, source.quote, NEWS_LIMITS.quoteMin, NEWS_LIMITS.quoteMax);
    const read = readAtInstant(source.readAt);
    if (Number.isNaN(read)) {
      errors.push(`${at}.readAt "${source.readAt}": a day (2026-12-03) or an instant with offset`);
    } else if (read > deps.now.getTime() + 5 * 60_000) {
      errors.push(`${at}.readAt "${source.readAt}" is in the future`);
    } else if (deps.now.getTime() - read > 3 * 24 * 60 * 60 * 1000) {
      warnings.push(`${at}.readAt "${source.readAt}": read more than 3 days ago; re-read it before publishing news`);
    }
  });

  /* ---- corrections and publish kind -------------------------------------- */
  let kind: PublishKind | null = null;
  const corrections = draft.corrections ?? [];
  if (!previous) {
    if (corrections.length > 0) errors.push("corrections: a piece that was never published has nothing to correct; remove them");
    kind = "new";
  } else if (previous.withdrawnAt) {
    errors.push(`the piece was withdrawn on ${previous.withdrawnAt}; publish it again under a new id`);
    kind = "withdrawn";
  } else {
    if (corrections.length < previous.corrections.length) {
      errors.push(`corrections: ${previous.corrections.length} already published; they are never removed`);
    }
    previous.corrections.forEach((done, index) => {
      const now = corrections[index];
      if (now && (now.ca !== done.text.ca || now.es !== done.text.es || (now.en ?? undefined) !== (done.text.en ?? undefined))) {
        errors.push(`corrections[${index}]: published on ${done.at}; its text never changes`);
      }
    });
    const changed = draftFingerprint(draft) !== previous.fingerprint;
    const added = corrections.length > previous.corrections.length;
    if (changed && !added) {
      errors.push("the piece is live and its content changed: add a correction note (corrections[]) saying what changed; never a silent edit");
    }
    kind = changed || added ? "correction" : "unchanged";
  }

  return { ok: errors.length === 0, errors, warnings, draft, kind };
}

/* -------------------------------------------------------------------------- */
/* The summary the head pastes to the owner                                    */
/* -------------------------------------------------------------------------- */

export function draftSummary(result: CheckResult): string {
  const lines: string[] = [];
  const draft = result.draft;
  if (draft) {
    lines.push(`NOTÍCIA ${draft.id}${result.kind ? ` (${result.kind === "new" ? "nova" : result.kind === "correction" ? "correcció" : result.kind === "unchanged" ? "sense canvis" : "retirada"})` : ""}`);
    for (const locale of draftLocales(draft)) {
      const edition = draftEdition(draft, locale);
      if (!edition) continue;
      lines.push(`[${locale}] ${edition.title}`);
      lines.push(`     ${newsHref(locale, edition.slug)}  ->  hub ${normalisePath(draft.hub[locale] ?? "")}/`);
    }
    lines.push(`Entradeta: ${draft.ca.lead}`);
    lines.push("Fonts:");
    for (const source of draft.sources) {
      lines.push(`  - ${source.publisher} (llegida ${source.readAt}): ${source.url}`);
      lines.push(`    «${source.quote}»`);
    }
    // The owner judges whether the photograph shows the piece's subject: what it depicts, not only its file.
    lines.push(`Imatge: ${draft.image}${draft.imageAlt?.ca ? ` (${draft.imageAlt.ca})` : ""}`);
    const corrections = draft.corrections ?? [];
    if (corrections.length > 0) lines.push(`Correcció: ${corrections.at(-1)?.ca}`);
  }
  lines.push(result.ok ? "CHECK: OK" : `CHECK: ${result.errors.length} error(s)`);
  for (const error of result.errors) lines.push(`  ERROR ${error}`);
  for (const warning of result.warnings) lines.push(`  avís  ${warning}`);
  return lines.join("\n");
}
