/**
 * Shapes of the Christmas fairs family.
 *
 * One committed file, `snapshot.json`, written only by
 * `scripts/christmas-fairs-snapshot.ts` from two official open datasets:
 *
 *   - the fairs calendar (`vm32-przc`, Departament d'Empresa i Treball): the
 *     fairs registered for the season whose name says Christmas (`classify.ts`),
 *     with the place and the organiser's website exactly as registered;
 *   - the cultural agenda (`rhpv-yr4f`, Departament de Cultura): its fairs and
 *     markets whose title says Christmas (none on 30 Oct 2026; organisers add
 *     them through November, which is why the snapshot is rebuilt weekly).
 *
 * A third, hand-kept list, `organisers.ts`, adds what an organiser has
 * published on its own official page and the open data does not carry (or
 * carries with other dates): each entry with its URL, the date it was read and
 * the sentence that gives the dates. Pages merge the two in `data.ts`.
 */

import type { SnapshotSource } from "@/lib/programmatic/weekend/types";

export type { SnapshotSource };

/** Where a fair's dates come from. */
export type FairSource = "fairs" | "agenda" | "organiser";

export interface SnapshotChristmasFair {
  /** "vm32:<id_activitats_firals>" or "agenda:<codi>". */
  id: string;
  source: Exclude<FairSource, "organiser">;
  /** As the organiser registered it (Catalan): a proper name, shown in every language. */
  name: string;
  /** The calendar's Spanish rendering (`nom_castellano`), when it has one. */
  nameEs: string | null;
  /** INE code of the municipality, five digits. */
  ine: string;
  /** ISO dates. */
  start: string;
  end: string;
  /** `ubicaci` (fairs) or `espai` (agenda), as written; null when empty. */
  place: string | null;
  /** Organiser's website (fairs) or the activity's page (agenda), https; null when missing. */
  web: string | null;
  /**
   * True when the calendar's website did not lead to the organiser when the
   * snapshot was built, and `web` is the council's own site instead
   * (`WEB_REPLACEMENTS` in rows.ts).
   */
  webReplaced: boolean;
  /** `organitzador_firal`, as registered. */
  organiser: string | null;
  /** `any_primera_edici`: the year of the first edition, when the calendar gives one. */
  since: number | null;
  /** `dates_a_confirmar` = "Sí". Such a fair is listed but does not give its town a page. */
  toConfirm: boolean;
}

export interface ChristmasSnapshot {
  /** Day the sources were read (Europe/Madrid): the "last checked" date the pages print. */
  readOn: string;
  /** The season the snapshot covers: fairs overlapping [from, to]. */
  season: { from: string; to: string };
  sources: { fairs: SnapshotSource; agenda: SnapshotSource };
  /** What the script measured, for the record and the report. */
  measured: {
    /** Rows in the fairs calendar, of any kind and date. */
    fairRows: number;
    /** Of those, with a Christmas name, any date. */
    fairChristmas: number;
    /** Agenda rows read for the season (any kind). */
    agendaRows: number;
    /** Of those, Christmas fairs or markets. */
    agendaChristmas: number;
  };
  /** Season fairs from the two datasets, in date order. */
  fairs: SnapshotChristmasFair[];
}

/** An organiser's own announcement, read by hand on its official page. */
export interface OrganiserFair {
  /** "org:<town-slug>-<short>": stable, used as the React key and in tests. */
  id: string;
  ine: string;
  /** As the organiser writes it. */
  name: string;
  start: string;
  end: string;
  /** As the organiser writes it; null when the page names no place. */
  place: string | null;
  url: string;
  publisher: string;
  /** Day the page was read (Europe/Madrid). */
  readOn: string;
  /** The sentence that gives the dates, verbatim. */
  quote: string;
  /** The calendar's fair this announcement corrects (its snapshot id), when the dates differ. */
  replaces?: string;
  /**
   * Opening hours as the page gives them, per locale ("de 10 a 20 h"), only
   * when the page states them for this edition; never last year's.
   */
  hours?: Localized;
  /** Days inside [start, end] on which the page says the fair is closed (ISO). */
  closed?: readonly string[];
  /**
   * Other snapshot rows that are this same fair (typically the cultural
   * agenda's listing of it, which the script's overlap check cannot match
   * against an organiser's corrected dates): dropped from the list, so the
   * fair is shown once.
   */
  alsoReplaces?: readonly string[];
  /**
   * What the organiser's own pages say about this edition beyond the dates
   * (programme, getting there, tickets), read on `details.readOn`. Only for
   * the most-searched fairs, and only facts those pages print for this year.
   */
  details?: FairDetails;
}

/** One short sentence per locale. */
export type Localized = { ca: string; es: string; en: string };

/** One official page the details were read on, as the page links it. */
export interface DetailLink {
  label: Localized;
  url: string;
}

/**
 * One day of a fair as its official pages print it (3 Dec 2026, lot 35A): the
 * day-by-day table near the top of a town page. Only the days and items the
 * pages give; a day with nothing listed but the opening hours says so.
 */
export interface FairDay {
  /** ISO date. */
  date: string;
  /** That day's opening hours, as the pages give them. */
  hours: Localized;
  /** The day's main items (time, act, place), short; plain text. */
  what: Localized;
}

/**
 * The organiser's programme and practical information for one edition, as
 * its official pages print them (20 Nov 2026: Canyelles). Every line is one
 * fact from `links`, written per locale; inline Markdown links allowed. No
 * prices unless the page gives them, no "free entry" unless the page says so.
 */
export interface FairDetails {
  /** Day these pages were read (Europe/Madrid). */
  readOn: string;
  /** Programme highlights, one line each (time, act, place). */
  programme: readonly Localized[];
  /** What the organiser presents as new this year. */
  news?: readonly Localized[];
  /** Getting there: shuttle buses, parking, one paragraph each. */
  access?: readonly Localized[];
  /** The "how to get there" heading, in the query's words, when `access` is given. */
  accessTitle?: Localized;
  /** Tickets, as the organiser states them (which spaces need one). */
  tickets?: Localized;
  /** What stays on after the fair (a second weekend, an exhibition). */
  after?: Localized;
  /** Why the dates differ from the official calendar's, when the organiser says. */
  why?: Localized;
  /**
   * The description's second sentence for this town (replaces "Dates
   * oficials, com arribar-hi…"): what the programme adds, in the query's words.
   */
  snippet?: Localized;
  /** Daily opening and closing time ("09:00", "21:00"), when the pages give the same for every day: the Event's start and end times. */
  times?: { opens: string; closes: string };
  /** The official pages these lines come from (programme, map, timetables). */
  links: readonly DetailLink[];
  /**
   * Day by day (3 Dec 2026, lot 35A): one row per day the pages give, in date
   * order, inside [start, end]. Shown as a table right after the key facts.
   */
  days?: readonly FairDay[];
  /** How many stalls, as the pages count them ("211 parades…"): a row of the key facts. */
  stalls?: Localized;
  /**
   * True only when an official page says the fair is free to enter (the
   * Agenda Cultural's "Activitat gratuïta"): the Event's `isAccessibleForFree`.
   */
  free?: boolean;
  /** Who organises it, as its own site names itself, when that is not the page the dates come from (`OrganiserFair.publisher`). */
  organizer?: { name: string; url: string };
}

/**
 * A fairs-calendar row whose organiser's own page was read and does not
 * carry the 2026 edition yet (it still shows 2025, or no year at all): the
 * page shows the calendar's dates and says plainly that the organiser has not
 * confirmed them.
 */
export interface UnconfirmedFair {
  /** The snapshot row (`vm32:<id>`). */
  fairId: string;
  url: string;
  publisher: string;
  readOn: string;
  /** What the official page shows today, per locale (one short sentence). */
  shows: Localized;
}

/** A market people search for whose dates for this season are not published yet. */
export interface PendingMarket {
  id: string;
  ine: string;
  name: string;
  url: string;
  publisher: string;
  readOn: string;
  /** What the official page shows today, per locale (one short sentence). */
  shows: { ca: string; es: string; en: string };
}

/** One fair as the pages show it: a calendar or agenda row, or an organiser's announcement. */
export interface Fair {
  id: string;
  source: FairSource;
  name: string;
  nameEs: string | null;
  ine: string;
  start: string;
  end: string;
  place: string | null;
  /**
   * True when `place` is the calendar's (or agenda's) because the organiser's own
   * page names none: its source is the dataset, not `checked`.
   */
  placeFromDataset?: boolean;
  web: string | null;
  webReplaced: boolean;
  organiser: string | null;
  since: number | null;
  toConfirm: boolean;
  /** Set when the dates come from (or were checked on) an organiser's page. */
  checked: { url: string; publisher: string; readOn: string; quote: string } | null;
  /** The calendar's dates, when an organiser's page gives others (the page's are shown). */
  datasetDates: { start: string; end: string } | null;
  /** Opening hours from the page in `checked`, when it gives them. */
  hours: Localized | null;
  /** Days inside [start, end] the fair is closed, per the page in `checked`. */
  closed: readonly string[];
  /** Set when the organiser's page was read and does not carry the 2026 edition yet. */
  unconfirmed: Omit<UnconfirmedFair, "fairId"> | null;
  /** The organiser's programme and practical information, when read (`OrganiserFair.details`). */
  details: FairDetails | null;
}
