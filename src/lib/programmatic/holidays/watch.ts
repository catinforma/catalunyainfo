import { findLocalOrders, type DogcDocument, type DogcIssue, type LocalOrderHit } from "./ingest";

/**
 * `npm run holidays:snapshot -- watch`: is next year's local-holiday order
 * out, has it been amended or corrected, have the open data caught up? Built
 * to run every day (cron or by hand) with a handful of requests: the newest
 * DOGC summary, only the issues published since the last run (state file),
 * the order's own document record once it exists, the open-data metadata and
 * one count, and Treball's "Normativa relacionada" page. Pure functions here;
 * the script does the I/O. Tested in `tests/holiday-watch.test.ts`.
 */

export interface WatchOpenData {
  /** ISO date the dataset's rows last changed (Socrata `rowsUpdatedAt`). */
  rowsUpdatedAt: string | null;
  /** ISO date its metadata last changed (`viewLastModified`). */
  viewLastModified: string | null;
  /** Rows with `any_calendari` = the watched year. */
  rows: number;
}

export interface WatchState {
  year: number;
  /** The newest DOGC issue read (its documents included). */
  lastIssue: number | null;
  lastIssueDate: string | null;
  order: LocalOrderHit | null;
  amendments: LocalOrderHit[];
  corrections: LocalOrderHit[];
  /** The shop-opening resolution of the same year ("obertura comercial autoritzada de diversos municipis per a l'any …"). */
  shops: DogcDocument | null;
  /** From the order's document record: later documents amending it, corrections linked to it. */
  orderAffectations: number | null;
  orderCorrections: number | null;
  openData: WatchOpenData | null;
  treballListsOrder: boolean | null;
  /** ISO timestamp of the run that wrote the state. */
  checkedAt: string | null;
}

export function emptyState(year: number): WatchState {
  return {
    year,
    lastIssue: null,
    lastIssueDate: null,
    order: null,
    amendments: [],
    corrections: [],
    shops: null,
    orderAffectations: null,
    orderCorrections: null,
    openData: null,
    treballListsOrder: null,
    checkedAt: null,
  };
}

/**
 * The issues to read besides the newest one (whose documents come with the
 * "last published" call): those after the last run, at most `cap`; on a
 * first run, the `firstRun` issues before the newest (about a week).
 */
export function issuesToRead(newest: number, lastSeen: number | null, cap = 15, firstRun = 5): { issues: number[]; truncated: boolean } {
  const from = lastSeen === null ? newest - firstRun : lastSeen + 1;
  const all: number[] = [];
  for (let n = from; n < newest; n++) all.push(n);
  return { issues: all.slice(-cap), truncated: all.length > cap };
}

const SHOP_TITLE = /obertura comercial autoritzada de diversos municipis per a l['’]any (\d{4})/i;

export function findShopResolution(issue: DogcIssue, year: number): DogcDocument | null {
  return issue.documents.find((doc) => Number(SHOP_TITLE.exec(doc.title)?.[1]) === year) ?? null;
}

export interface Observed {
  /** Every issue read this run, newest included. */
  issues: DogcIssue[];
  /** From the order's document record, when the order is known (else null). */
  orderRecord: { affectations: number; corrections: number } | null;
  openData: WatchOpenData | null;
  treballListsOrder: boolean | null;
  now: string;
}

const key = (hit: { documentId: string }) => hit.documentId;

/**
 * Folds one run into the state and says what is new. `published` is true
 * once the order is known (this run or before), so a daily cron keeps
 * reporting it until the state file is reset.
 */
export function updateWatch(previous: WatchState, observed: Observed): { state: WatchState; news: string[]; published: boolean } {
  const state: WatchState = structuredClone(previous);
  const news: string[] = [];
  const year = state.year;
  for (const issue of [...observed.issues].sort((a, b) => a.numDOGC - b.numDOGC)) {
    if (state.lastIssue === null || issue.numDOGC >= state.lastIssue) {
      state.lastIssue = issue.numDOGC;
      state.lastIssueDate = issue.date ?? state.lastIssueDate;
    }
    for (const hit of findLocalOrders(issue, year)) {
      const list = hit.kind === "order" ? null : hit.kind === "amendment" ? state.amendments : state.corrections;
      if (hit.kind === "order") {
        if (!state.order || state.order.documentId !== hit.documentId) {
          if (state.order) news.push(`ANOTHER ORDER for ${year}: ${hit.title} (the one on file is ${state.order.documentId}): read both by hand`);
          else news.push(`ORDER PUBLISHED: ${hit.title}`);
          state.order = state.order ?? hit;
        }
      } else if (list && !list.some((h) => key(h) === key(hit))) {
        list.push(hit);
        news.push(`${hit.kind === "amendment" ? "AMENDMENT" : "CORRECTION"} PUBLISHED: ${hit.title}`);
      }
    }
    const shops = findShopResolution(issue, year);
    if (shops && state.shops?.documentId !== shops.documentId) {
      state.shops = shops;
      news.push(`SHOP-OPENING RESOLUTION for ${year} published: ${shops.title}`);
    }
  }
  if (observed.orderRecord) {
    if (state.orderAffectations !== null && observed.orderRecord.affectations > state.orderAffectations) {
      news.push(`the order's DOGC record now lists ${observed.orderRecord.affectations} amending document(s) (was ${state.orderAffectations})`);
    }
    if (state.orderCorrections !== null && observed.orderRecord.corrections > state.orderCorrections) {
      news.push(`the order's DOGC record now lists ${observed.orderRecord.corrections} correction(s) (was ${state.orderCorrections})`);
    }
    state.orderAffectations = observed.orderRecord.affectations;
    state.orderCorrections = observed.orderRecord.corrections;
  }
  if (observed.openData) {
    const before = state.openData;
    if (observed.openData.rows > 0 && (before?.rows ?? 0) === 0) news.push(`OPEN DATA: b4eh-r8up now has ${observed.openData.rows} rows for ${year}`);
    else if (before && observed.openData.rows !== before.rows) news.push(`OPEN DATA: ${year} rows ${before.rows} -> ${observed.openData.rows}`);
    if (before?.rowsUpdatedAt && observed.openData.rowsUpdatedAt && observed.openData.rowsUpdatedAt !== before.rowsUpdatedAt) {
      news.push(`OPEN DATA: rows updated ${observed.openData.rowsUpdatedAt} (was ${before.rowsUpdatedAt})`);
    }
    state.openData = observed.openData;
  }
  if (observed.treballListsOrder !== null) {
    if (observed.treballListsOrder && !state.treballListsOrder) news.push(`Treball's "Normativa relacionada" now lists a ${year} local order`);
    state.treballListsOrder = observed.treballListsOrder;
  }
  state.checkedAt = observed.now;
  return { state, news, published: state.order !== null };
}
