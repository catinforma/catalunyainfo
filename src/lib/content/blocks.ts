import { z } from "zod";

import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";

import { dayDependentText } from "./day-dependent-text";

/**
 * The body of every entry is an ordered array of typed blocks, not a blob of
 * HTML.
 *
 * Why: structured blocks are what let us (a) render server-side with zero
 * `dangerouslySetInnerHTML`, so stored content can never inject script;
 * (b) emit precise structured data (FAQ, HowTo, tables, opening hours);
 * (c) reshape the same content for different viewports without reflowing
 * arbitrary markup; and (d) validate content quality automatically.
 *
 * Inline formatting inside text fields uses a deliberately tiny markdown
 * subset parsed in `inline.ts` into React nodes: **bold**, _italic_,
 * `code` and [label](https://url). Nothing else is accepted.
 */

const inlineText = z.string().max(5000);

export const headingBlock = z.object({
  type: z.literal("heading"),
  level: z.union([z.literal(2), z.literal(3), z.literal(4)]),
  text: z.string().min(1).max(300),
  /** Stable anchor id. Generated from `text` when omitted. */
  id: z.string().max(120).optional(),
});

export const paragraphBlock = z.object({
  type: z.literal("paragraph"),
  text: inlineText,
  lead: z.boolean().optional(),
});

export const listBlock = z.object({
  type: z.literal("list"),
  ordered: z.boolean().default(false),
  items: z.array(inlineText).min(1).max(100),
});

export const quoteBlock = z.object({
  type: z.literal("quote"),
  text: inlineText,
  cite: z.string().max(240).optional(),
  citeUrl: z.string().url().optional(),
});

export const imageBlock = z.object({
  type: z.literal("image"),
  mediaId: z.string().uuid(),
  size: z.enum(["inline", "wide", "full"]).default("wide"),
  captionOverride: z.string().max(500).optional(),
});

export const galleryBlock = z.object({
  type: z.literal("gallery"),
  mediaIds: z.array(z.string().uuid()).min(2).max(24),
  layout: z.enum(["grid", "carousel"]).default("grid"),
});

export const tableBlock = z.object({
  type: z.literal("table"),
  caption: z.string().max(300).optional(),
  headers: z.array(z.string().max(200)).min(1).max(12),
  rows: z.array(z.array(inlineText).max(12)).max(300),
  /** Free-text note under the table, typically the source and date. */
  note: z.string().max(400).optional(),
  /** Column index to keep pinned when the table scrolls horizontally. */
  stickyColumn: z.number().int().min(0).max(11).optional(),
  /**
   * Links in this table's cells are tap targets (about 44 px tall) on a phone:
   * adds `ci-table--taplinks`. Set only where a link is the answer itself (the
   * Spain shops guide's Catalonia cells); every other table keeps its in-text links.
   */
  tapLinks: z.boolean().optional(),
  /**
   * A short numeric table that stays a grid on a phone instead of stacking
   * each row into a card (3 Dec 2026, lot 35B: the weather guide's 12-month
   * table was 13 tall cards, about 2,000 px). Adds `ci-table--grid`: below
   * 40rem the table keeps its rows, scrolls sideways inside its box with the
   * first column pinned. Only for short cells (numbers, a month name).
   */
  compact: z.boolean().optional(),
  /**
   * An `id` for each row (same length as `rows`), so a link can jump to it. With
   * `jumpLabel`, the renderer prints a server-rendered list of links above the
   * table, one per row and sorted by name ("Go to your community"), no script
   * needed. Only the Spain school calendar's Christmas table uses it.
   */
  rowIds: z.array(z.string().regex(/^[a-z0-9-]{1,80}$/)).max(300).optional(),
  jumpLabel: z.string().max(80).optional(),
});

/**
 * The single most valuable block on a practical guide: the answer, above the
 * fold, attributable to a source. Also feeds structured data.
 */
export const keyFactsBlock = z.object({
  type: z.literal("keyFacts"),
  title: z.string().max(200).optional(),
  items: z
    .array(
      z.object({
        label: z.string().min(1).max(120),
        value: inlineText,
        sourceId: z.string().uuid().optional(),
      }),
    )
    .min(1)
    .max(20),
});

export const calloutBlock = z.object({
  type: z.literal("callout"),
  tone: z.enum(["info", "tip", "warning", "official"]).default("info"),
  title: z.string().max(200).optional(),
  text: inlineText,
});

export const stepsBlock = z.object({
  type: z.literal("steps"),
  title: z.string().max(200).optional(),
  items: z
    .array(
      z.object({
        title: z.string().min(1).max(200),
        text: inlineText.optional(),
        mediaId: z.string().uuid().optional(),
      }),
    )
    .min(2)
    .max(30),
});

export const faqBlock = z.object({
  type: z.literal("faq"),
  title: z.string().max(200).optional(),
  items: z
    .array(
      z.object({
        question: z.string().min(1).max(300),
        answer: inlineText,
        /** Stable anchor id, so another page can link to this one question. */
        id: z
          .string()
          .max(120)
          .regex(/^[a-z0-9-]+$/)
          .optional(),
      }),
    )
    .min(1)
    .max(30),
});

export const mapBlock = z.object({
  type: z.literal("map"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  zoom: z.number().int().min(1).max(19).default(13),
  /**
   * Additional labelled points, for a destination hub covering several
   * villages. Coordinates come from the editorial package and are never
   * inferred; a wrong coordinate sends someone to the wrong valley.
   */
  points: z
    .array(
      z.object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        label: z.string().min(1).max(120),
        href: z.string().max(600).optional(),
      }),
    )
    .max(40)
    .optional(),
  title: z.string().max(200).optional(),
  markers: z
    .array(
      z.object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        label: z.string().max(160),
      }),
    )
    .max(50)
    .default([]),
});

/** Allowlisted embed providers only. Anything else is rejected at save time. */
export const EMBED_PROVIDERS = ["youtube", "vimeo", "openstreetmap", "spotify"] as const;

export const embedBlock = z.object({
  type: z.literal("embed"),
  provider: z.enum(EMBED_PROVIDERS),
  /** Provider-specific id, never a raw URL, so nothing arbitrary is framed. */
  embedId: z.string().min(1).max(200),
  title: z.string().min(1).max(240),
  aspectRatio: z.enum(["16:9", "4:3", "1:1"]).default("16:9"),
});

export const relatedLinksBlock = z.object({
  type: z.literal("relatedLinks"),
  title: z.string().max(200).optional(),
  entryIds: z.array(z.string().uuid()).min(1).max(12),
});

export const dividerBlock = z.object({ type: z.literal("divider") });

/**
 * A folded stretch of a long page (3 Dec 2026, lot 33B: pages per session 1.13,
 * the strike hub 43,000 px tall on a phone): the blocks between a `foldStart`
 * and the next `foldEnd` render inside one native <details>, closed, under
 * `summary` (components/blocks/BlockRenderer.tsx). Flat markers rather than a
 * nested list, so every reader of the body (the FAQ structured data, the
 * search text, the body-dates hash, the tests) still sees the blocks inside;
 * the content stays in the server HTML. `id` names the fold for the index
 * (`tableOfContents` lists the fold, not the headings inside it). Used only for
 * archives and reference sections: past strikes, the legal background, the
 * longer FAQ; never for the answer.
 */
export const foldStartBlock = z.object({
  type: z.literal("foldStart"),
  summary: z.string().min(1).max(200),
  id: z.string().max(120).optional(),
});
export const foldEndBlock = z.object({ type: z.literal("foldEnd") });

/**
 * "En català · En castellano · In English": the same entry in each language,
 * as a visible line in the body (the header switcher is easy to miss).
 * Configuration-free: the renderer draws it from the entry's published
 * translations, the ones hreflang lists, so it cannot point at an edition
 * that does not exist, and each link carries `hreflang` and `lang`.
 */
export const languageLinksBlock = z.object({ type: z.literal("languageLinks") });

/** Placeholder rendered where an ad unit may live later. Renders nothing. */
export const adSlotBlock = z.object({
  type: z.literal("adSlot"),
  placement: z.enum(["in-article-1", "in-article-2"]),
});

/**
 * The contact form.
 *
 * A block rather than a bespoke route so the contact page stays an ordinary
 * `page` entry an editor can reword in the CMS. It carries no configuration
 * that could change where a message is delivered - the destination lives in
 * server code - so an editor can place the form, never redirect it.
 */
export const contactFormBlock = z.object({
  type: z.literal("contactForm"),
});

/**
 * A calculator.
 *
 * Deliberately NOT an expression language. A payload that can carry arbitrary
 * formulas is a payload that can carry arbitrary code, and the CMS stores
 * untrusted JSON. The model here is fixed and small, and it still covers every
 * calculator on the roadmap:
 *
 *   result = sum of terms;  term = product of factors
 *
 * A factor is either a constant, the value of an input, or the amount attached
 * to the selected option of a dropdown. An input factor may be clamped, which
 * is what makes a capped charge expressible — the Catalan tourist tax applies
 * to a maximum of seven nights, so `{ input: "nights", max: 7 }`.
 *
 * Every rate comes from the editorial package, sourced and dated. Nothing is
 * computed from figures this repository invented.
 */
export const calculatorFactor = z.union([
  z.object({ value: z.number() }),
  z.object({
    input: z.string().min(1).max(40),
    /** Clamp before multiplying, for capped charges. */
    max: z.number().optional(),
    min: z.number().optional(),
  }),
  /** The `amount` on the currently selected option of a select input. */
  z.object({ optionAmount: z.string().min(1).max(40) }),
]);

export const calculatorBlock = z.object({
  type: z.literal("calculator"),
  title: z.string().max(200),
  intro: inlineText.optional(),
  inputs: z
    .array(
      z.union([
        z.object({
          kind: z.literal("number"),
          id: z.string().min(1).max(40),
          label: z.string().min(1).max(120),
          min: z.number().default(0),
          max: z.number().default(999),
          step: z.number().default(1),
          value: z.number().default(1),
          suffix: z.string().max(20).optional(),
        }),
        z.object({
          kind: z.literal("select"),
          id: z.string().min(1).max(40),
          label: z.string().min(1).max(120),
          options: z
            .array(
              z.object({
                value: z.string().min(1).max(60),
                label: z.string().min(1).max(160),
                /** Rate carried by this option, in the output's unit. */
                amount: z.number().default(0),
              }),
            )
            .min(1)
            .max(30),
        }),
      ]),
    )
    .min(1)
    .max(8),
  outputs: z
    .array(
      z.object({
        label: z.string().min(1).max(160),
        terms: z.array(z.object({ factors: z.array(calculatorFactor).min(1).max(6) })).min(1).max(8),
        unit: z.string().max(12).default("€"),
        decimals: z.number().int().min(0).max(2).default(2),
        emphasis: z.boolean().default(false),
      }),
    )
    .min(1)
    .max(6),
  /** Where the rates come from. Required: a calculator without a source is a guess. */
  note: z.string().min(1).max(400),
});

/**
 * A list of dated entries the reader can add to their own calendar.
 *
 * Generates an .ics file in the browser from the dates in the payload. It
 * invents nothing: if a date is not in the package, it is not in the file.
 */
export const calendarBlock = z.object({
  type: z.literal("calendar"),
  title: z.string().max(200),
  intro: inlineText.optional(),
  /** Shown on the download button. */
  downloadLabel: z.string().max(80).default("Add to calendar"),
  filename: z.string().max(60).default("catalunyainfo"),
  events: z
    .array(
      z.object({
        /** ISO date, `YYYY-MM-DD`. All-day events only. */
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        /** Optional inclusive end date, for multi-day entries. */
        endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        title: z.string().min(1).max(200),
        note: z.string().max(300).optional(),
        /** Free text: "estatal", "Catalunya", a municipality. */
        scope: z.string().max(80).optional(),
      }),
    )
    .min(1)
    .max(120),
  note: z.string().max(400).optional(),
});

/**
 * A conditions map by comarca.
 *
 * Built for the mushroom report, where the query data shows people asking for
 * `mapa bolets catalunya 2026`, `predicció bolets catalunya` and
 * `on trobar bolets aquesta setmana`. What they are asking for and what we are
 * willing to publish are not the same thing, and the schema is where that line
 * is held rather than in an editor's good intentions:
 *
 *  - **There is no coordinate field, anywhere.** Not optional, not nullable —
 *    absent. A block that cannot represent a point cannot leak a picking spot,
 *    however the copy is written. Areas are named administrative units.
 *  - **The level vocabulary is closed**, and every term describes *conditions*.
 *    There is no value meaning "there are mushrooms here". Rain and temperature
 *    are measurable and get published; fruiting is inferred and does not.
 *  - **`source` and `verifiedAt` are required.** A conditions claim with no
 *    measurement behind it and no date on it is an opinion, and this block will
 *    not carry one.
 *
 * `href` links an area to a page that exists. It is a path, checked by the
 * publisher against the real registry, so an area cannot link into nothing.
 */
export const conditionLevel = z.enum(["favourable", "moderate", "limiting", "unknown"]);

export const conditionsMapBlock = z.object({
  type: z.literal("conditionsMap"),
  title: z.string().max(200),
  intro: inlineText.optional(),
  legend: z
    .array(z.object({ level: conditionLevel, label: z.string().min(1).max(80) }))
    .min(2)
    .max(4),
  areas: z
    .array(
      z.object({
        /** Comarca or other named administrative area. Never a point. */
        name: z.string().min(1).max(80),
        level: conditionLevel,
        /** Measured facts only: rainfall, temperature, days since rain. */
        note: inlineText.optional(),
        /** Path to a page that exists, `/ca/...`. */
        href: z.string().regex(/^\/[a-z]{2}\/[a-z0-9\-/]+\/$/).optional(),
      }),
    )
    .min(1)
    .max(60),
  source: z.object({ name: z.string().min(1).max(200), url: z.string().url() }),
  /** ISO date the levels were last checked against the source. */
  verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().max(400).optional(),
});

/**
 * The tourist tax calculator.
 *
 * Configuration-free on purpose, like `contactForm`. Rates live in
 * `src/lib/content/tourist-tax/rates.ts`, under review and version control,
 * so nobody can change a tax figure through the editing interface.
 */
export const touristTaxBlock = z.object({
  type: z.literal("touristTax"),
});

/**
 * The Barcelona transport-pass selector.
 *
 * Configuration-free, like `touristTax`. Fares live in
 * `src/lib/content/transport-cards/rates.ts`, read from TMB's own page and
 * under review, so nobody can change a fare through the editing interface.
 */
export const transportPassesBlock = z.object({
  type: z.literal("transportPasses"),
});

/**
 * "Is today a public holiday in Catalonia?"
 *
 * Configuration-free, like the other utility blocks. The dates live in
 * `holidays/calendar.ts`, read from the Generalitat's own calendar, so a
 * holiday cannot be added or removed through the editing interface. Rendered on
 * the server, because the answer has to be in the HTML.
 */
export const holidayTodayBlock = z.object({
  type: z.literal("holidayToday"),
});

/**
 * Today's and tomorrow's Barcelona metro hours, computed from TMB's rules in
 * `metro/tonight.ts`. Configuration-free like the other utility blocks, so the
 * hours cannot be typed in through the editor.
 */
export const metroTonightBlock = z.object({
  type: z.literal("metroTonight"),
});

/**
 * This weekend's activities, read at render time from the Generalitat's
 * open-data cultural agenda. Configuration-free: the window is computed from
 * the date, so the block cannot be left pointing at a weekend that has passed.
 */
export const weekendAgendaBlock = z.object({
  type: z.literal("weekendAgenda"),
});

/**
 * Every municipality's local holidays, read from the Generalitat's open data.
 * Configuration-free: the year is the current one, and a year with no
 * published rows is reported as such rather than guessed.
 */
export const localHolidaysBlock = z.object({
  type: z.literal("localHolidays"),
});

/**
 * Every municipality's shop opening days over Christmas 2026, with a filter
 * box (5 Nov 2026). Configuration-free: the days live in code
 * (`batch02/shops-christmas.ts`), checked against the DOGC resolution.
 */
export const shopsChristmasBlock = z.object({
  type: z.literal("shopsChristmas"),
});

/**
 * "Can shops open today in Barcelona? And this Sunday?" (23 Nov 2026), worked
 * out from the official calendars in `batch02/shops-today.ts`. Configuration-
 * free and day-dependent: the date is today's, so it cannot be left answering
 * a day that has passed.
 */
export const shopsTodayBlock = z.object({
  type: z.literal("shopsToday"),
});

/**
 * "When do shops start opening on Sundays for Christmas?" (25 Nov 2026): the
 * answer under that H2 in the shops guides, said in the tense of today
 * (`batch02/shops-sundays.ts`). Day-dependent. `scope`: Barcelona and Catalonia,
 * the rest of Spain (Catalan guide) or all Spain (Spain guide).
 */
export const shopsSundaysBlock = z.object({
  type: z.literal("shopsSundays"),
  scope: z.enum(["catalonia", "spainRest", "spain"]),
});

/**
 * "Do I pay for the blue or green zone in Barcelona today?" (24 Nov 2026),
 * worked out from AREA's published hours in `batch02/parking-today.ts`.
 * Configuration-free and day-dependent, like `shopsToday`.
 */
export const parkingTodayBlock = z.object({
  type: z.literal("parkingToday"),
});

/**
 * "Is there a Renfe or Rodalies strike now? The next train strike" (24 Nov
 * 2026), worked out from the rail strikes in `batch02/strikes.ts` and
 * `strikes-spain-data.ts` by `batch02/rail-strike-next.ts`. Configuration-free
 * and day-dependent, like `parkingToday`.
 */
export const railStrikeNextBlock = z.object({
  type: z.literal("railStrikeNext"),
});

/**
 * "¿Hay huelga mañana en Cataluña?" answered in one line for the day after the
 * render day (28 Nov 2026), from the strikes in `batch02/strikes.ts`
 * (`strikeTomorrowLine`). Configuration-free and day-dependent, like
 * `railStrikeNext`; only the Catalan strikes hub carries it.
 */
export const strikeTomorrowBlock = z.object({
  type: z.literal("strikeTomorrow"),
});

/**
 * Today's reservoir levels, read from the water agency's open data.
 * Configuration-free: the reading date comes from the data, so the block
 * cannot be left showing a day that has passed.
 */
export const reservoirLevelsBlock = z.object({
  type: z.literal("reservoirLevels"),
});

/**
 * The school calendar the current order sets, and what it says about today.
 * Configuration-free: the dates live in code, verified against the DOGC.
 */
export const schoolCalendarBlock = z.object({
  type: z.literal("schoolCalendar"),
});

/**
 * Election results in Catalonia from the Generalitat's open data, latest
 * election first. `kind` picks Congress or the Parliament of Catalonia.
 */
export const electionHistoryBlock = z.object({
  type: z.literal("electionHistory"),
  kind: z.enum(["congress", "parliament"]),
});

/**
 * The next clock change, computed from the permanent rule in Real Decreto
 * 236/2002. Configuration-free.
 */
export const clockChangeBlock = z.object({
  type: z.literal("clockChange"),
});

/**
 * Municipal election results with a municipality picker, from the
 * Generalitat's open data. Configuration-free; Barcelona is server-rendered.
 */
export const municipalElectionsBlock = z.object({
  type: z.literal("municipalElections"),
});

/**
 * Upcoming living nativity scenes ("pessebres vivents"), read at render time
 * from the Generalitat's open-data cultural agenda. Configuration-free: only
 * rows that have not ended are shown, so it cannot list a past season.
 */
export const livingNativitiesBlock = z.object({
  type: z.literal("livingNativities"),
});

/**
 * Snow on the ground at Meteocat's mountain stations, read at render time from
 * the XEMA open data (`snow/depth.ts`). Configuration-free: validated readings
 * only, each with its own time, so the block cannot show a stale depth as
 * today's.
 */
export const snowDepthBlock = z.object({
  type: z.literal("snowDepth"),
});

/**
 * The candidate lists for the 29 November 2026 general election in the four
 * Catalan provinces, read at render time from the BOE (presented 28 Oct,
 * proclaimed 3 Nov). Configuration-free: before the first publication day it
 * says the lists are not out, and it never shows an earlier election's.
 */
export const candidateListsBlock = z.object({
  type: z.literal("candidateLists"),
});

/**
 * The 2026-2027 school calendar of one Spanish community (`region`, its URL
 * slug) or, with `region: "espana"`, all of them side by side. Dates live in
 * code (`school-spain/regions.ts`), transcribed from each community's order;
 * "today" is computed in Europe/Madrid and rebuilt by the nightly cron.
 */
export const spainSchoolCalendarBlock = z.object({
  type: z.literal("spainSchoolCalendar"),
  region: z.string().regex(/^[a-z-]+$/).max(40),
});

/**
 * A stretch of an election guide that reads differently once the vote has
 * happened (24 Nov 2026): `pre` is what the page says until the end of polling
 * day, `after` what it says from Monday 30 November, `over` (optional, else
 * `after`) from Tuesday 8 December. The variants are ordinary blocks, kept as
 * raw objects here and parsed with `parseBody` when `resolveElectionPhased`
 * (content/election-phased.ts) picks one, so the schema needs no recursion.
 * The page resolves it on the server with the render time, before the table of
 * contents and the FAQ structured data are built; the nightly cron re-renders
 * pages carrying it (day-dependent.ts), which is what moves 30 Nov and 8 Dec.
 */
const rawBlocks = z.array(z.record(z.string(), z.unknown())).max(80);
export const electionPhasedBlock = z.object({
  type: z.literal("electionPhased"),
  pre: rawBlocks,
  after: rawBlocks,
  over: rawBlocks.optional(),
  /** Optional: read from Thu 26 Nov 14:00 Madrid (postal-vote hand-in closed) until `after` starts; else `pre`. */
  handin: rawBlocks.optional(),
  /** Optional: read from Thu 26 Nov 08:00 Madrid (the 72-hour notice window of the mesa duty has passed); else the earlier variant. */
  late: rawBlocks.optional(),
  /** Optional: read from Sun 29 Nov 08:00 Madrid (the tables were set up) until `after` starts; else the earlier variant. */
  held: rawBlocks.optional(),
});

/**
 * A stretch of a page shown only between two instants (27 Nov 2026; first
 * use: the Christmas lottery guide's "draw day" section, 22 Dec 2026). `on`
 * is read from `from` (inclusive) until `until` (exclusive), `off` (optional,
 * else nothing) the rest of the time. Raw blocks, parsed with `parseBody` when
 * `resolveDateWindows` (content/date-window.ts) picks one, like
 * `electionPhased`. The page resolves it with the render time before the table
 * of contents and the FAQ structured data are built, and the nightly cron
 * re-renders pages carrying one (day-dependent.ts), so a window that opens
 * and closes at Madrid midnight switches by itself just after 00:05.
 */
const instant = z.iso.datetime({ offset: true });
export const dateWindowBlock = z.object({
  type: z.literal("dateWindow"),
  from: instant,
  until: instant,
  on: rawBlocks,
  off: rawBlocks.optional(),
});

export const blockSchema = z.discriminatedUnion("type", [
  headingBlock,
  paragraphBlock,
  listBlock,
  quoteBlock,
  imageBlock,
  galleryBlock,
  tableBlock,
  keyFactsBlock,
  calloutBlock,
  stepsBlock,
  faqBlock,
  mapBlock,
  embedBlock,
  relatedLinksBlock,
  dividerBlock,
  foldStartBlock,
  foldEndBlock,
  languageLinksBlock,
  adSlotBlock,
  contactFormBlock,
  calculatorBlock,
  calendarBlock,
  touristTaxBlock,
  conditionsMapBlock,
  transportPassesBlock,
  holidayTodayBlock,
  metroTonightBlock,
  weekendAgendaBlock,
  localHolidaysBlock,
  shopsChristmasBlock,
  shopsTodayBlock,
  shopsSundaysBlock,
  parkingTodayBlock,
  railStrikeNextBlock,
  strikeTomorrowBlock,
  reservoirLevelsBlock,
  schoolCalendarBlock,
  electionHistoryBlock,
  clockChangeBlock,
  municipalElectionsBlock,
  livingNativitiesBlock,
  snowDepthBlock,
  candidateListsBlock,
  spainSchoolCalendarBlock,
  electionPhasedBlock,
  dateWindowBlock,
]);

export const bodySchema = z.array(blockSchema).max(500);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];
export type Body = Block[];

/** Parse untrusted JSON from the database, dropping anything malformed. */
export function parseBody(raw: unknown): Body {
  if (!Array.isArray(raw)) return [];
  const out: Body = [];
  for (const item of raw) {
    const parsed = blockSchema.safeParse(item);
    if (parsed.success) out.push(parsed.data);
  }
  return out;
}

/** Deterministic anchor id for a heading. */
export function headingId(block: z.infer<typeof headingBlock>): string {
  if (block.id) return block.id;
  return slugifyAnchor(block.text);
}

export function slugifyAnchor(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Plain-text projection used for full-text search, reading time and the
 * automatic quality checks. Stored in `entry_translations.search_text`.
 */
export function bodyToPlainText(body: Body, locale: Locale = DEFAULT_LOCALE): string {
  const parts: string[] = [];
  const strip = (s: string) =>
    s
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`]/g, "")
      .trim();

  for (const block of body) {
    switch (block.type) {
      case "heading":
        parts.push(block.text);
        break;
      case "paragraph":
        parts.push(strip(block.text));
        break;
      case "list":
        parts.push(...block.items.map(strip));
        break;
      case "quote":
        parts.push(strip(block.text));
        if (block.cite) parts.push(block.cite);
        break;
      case "table":
        if (block.caption) parts.push(block.caption);
        parts.push(...block.headers);
        for (const row of block.rows) parts.push(...row.map(strip));
        break;
      case "touristTax":
        // No prose of its own; the article around it carries the wording.
        break;
      case "calculator":
        parts.push(block.title);
        if (block.intro) parts.push(strip(block.intro));
        for (const input of block.inputs) parts.push(input.label);
        for (const output of block.outputs) parts.push(output.label);
        parts.push(strip(block.note));
        break;
      case "conditionsMap":
        parts.push(block.title);
        if (block.intro) parts.push(strip(block.intro));
        for (const area of block.areas) {
          parts.push(area.name);
          if (area.note) parts.push(strip(area.note));
        }
        if (block.note) parts.push(strip(block.note));
        break;
      case "calendar":
        parts.push(block.title);
        if (block.intro) parts.push(strip(block.intro));
        for (const event of block.events) {
          parts.push(event.title);
          if (event.scope) parts.push(event.scope);
          if (event.note) parts.push(event.note);
        }
        if (block.note) parts.push(strip(block.note));
        break;
      case "keyFacts":
        if (block.title) parts.push(block.title);
        for (const item of block.items) parts.push(item.label, strip(item.value));
        break;
      case "callout":
        if (block.title) parts.push(block.title);
        parts.push(strip(block.text));
        break;
      case "steps":
        if (block.title) parts.push(block.title);
        for (const item of block.items) {
          parts.push(item.title);
          if (item.text) parts.push(strip(item.text));
        }
        break;
      case "faq":
        if (block.title) parts.push(block.title);
        for (const item of block.items) parts.push(item.question, strip(item.answer));
        break;
      case "map":
      case "embed":
        if (block.title) parts.push(block.title);
        break;
      case "foldStart":
        parts.push(block.summary);
        break;
      case "foldEnd":
        break;
      case "electionPhased":
        // Search reads the page as it is until polling day.
        parts.push(bodyToPlainText(parseBody(block.pre), locale));
        break;
      case "dateWindow":
        // Search reads the page as it is outside the window: the same text every night.
        parts.push(bodyToPlainText(parseBody(block.off ?? []), locale));
        break;
      default:
        // Day-dependent blocks: a stable, date-free description (day-dependent-text.ts).
        parts.push(dayDependentText(block, locale));
        break;
    }
  }

  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function wordCount(text: string): number {
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

/** Average adult reading speed, rounded up, minimum one minute. */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(wordCount(text) / 220));
}

/** Headings suitable for an "on this page" table of contents. */
export function tableOfContents(body: Body): { id: string; text: string; level: 2 | 3 }[] {
  const out: { id: string; text: string; level: 2 | 3 }[] = [];
  let folded = false;
  for (const block of body) {
    // A fold is one entry of the index (its summary), not the headings it hides (3 Dec 2026).
    if (block.type === "foldStart") {
      folded = true;
      if (block.id) out.push({ id: block.id, text: block.summary, level: 2 });
      continue;
    }
    if (block.type === "foldEnd") {
      folded = false;
      continue;
    }
    if (folded || block.type !== "heading") continue;
    if (block.level !== 2 && block.level !== 3) continue;
    out.push({ id: headingId(block), text: block.text, level: block.level });
  }
  return out;
}
