/**
 * Reads the opening hours of a recycling centre (deixalleria) out of the
 * free text the Generalitat's open data gives ("Horari|De dilluns a dissabte
 * de 9h a 14h i de 16h a 19:30h. Diumenges i festius tancat."), and answers
 * "open on this day? at this time?" from the result. Pure: no data, no clock.
 *
 * Strict on purpose. Every clause must be one of the shapes below, or the
 * whole text is refused (null) and the centre gets no "open today" answer:
 *
 *   <days> [de|de les] <time> a <time> [i [de] <time> a <time>]…
 *   <days>[,] tancat|tancada
 *   festius intersetmanals tancat
 *   tancada a l'agost
 *   season headers: "horari d'hivern (1/11 al 31/03):", "d'octubre a abril:",
 *   "horari d'estiu (mai - oct):", "agost:", "juliol i agost,"
 *
 * <days> is a range ("de dilluns a divendres", "dilluns a dissabte") or a
 * list ("dilluns, dimecres i divendres", "diumenges i festius"). A later
 * clause overrides an earlier one for its days ("De dilluns a dissabte … .
 * Dilluns tancat."). A season header that does not start and end on a month
 * boundary, a season without months ("Estiu:"), a time like "1h6", text
 * after "excepte", or anything else unknown refuses the text.
 */

/** "HH:MM", 24 h, Europe/Madrid. */
export type Hhmm = string;
export type Interval = readonly [Hhmm, Hhmm];
/** Monday first: index 0 = Monday … 6 = Sunday. */
export type Week = readonly (readonly Interval[])[];

export interface HoursPeriod {
  /** Months (1-12) this week applies in; null = every month no other period names. */
  months: readonly number[] | null;
  week: Week;
}

export type HolidayRule =
  /** The text says it is closed on holidays; `midweekOnly` for "festius intersetmanals" (Monday to Friday). */
  | { kind: "closed"; midweekOnly?: true }
  /** The text gives hours for holidays ("Diumenges i festius de 9h a 14h"). */
  | { kind: "hours"; intervals: readonly Interval[] };

export interface ParsedHours {
  periods: readonly HoursPeriod[];
  /** null: the text says nothing about holidays. */
  holidays: HolidayRule | null;
  /** Days ("MM-DD") the text names as closed (only from an override: "excepte Nadal, Sant Esteve, Cap d'Any"). */
  closedOn?: readonly string[];
  /** The text says it is closed on the town's own local holidays (only from an override). */
  closedOnLocalHolidays?: true;
  /** Hours for named dates ("YYYY-MM-DD"), from the council's own page (`council.ts`): "24 i 31 de desembre de 9 a 18 h". */
  onDates?: Readonly<Record<string, readonly Interval[]>>;
}

const DAY_WORDS: Record<string, number | "holiday"> = {
  dilluns: 0,
  dimarts: 1,
  dimecres: 2,
  dijous: 3,
  divendres: 4,
  dissabte: 5,
  dissabtes: 5,
  diumenge: 6,
  diumenges: 6,
  festius: "holiday",
  festiu: "holiday",
};

const DAY = "(?:dilluns|dimarts|dimecres|dijous|divendres|dissabtes?|diumenges?|festius?)";
const TIME = "\\d{1,2}(?::\\d{2})?h?";
const SPAN = `(?:de les |de )?${TIME} a ${TIME}`;
const TIMES = `${SPAN}(?:,? i ${SPAN})*`;
const DAYS_RANGE = `(?:de )?${DAY} a ${DAY}`;
const DAYS_LIST = `${DAY}(?:, ${DAY})*(?: i ${DAY})?`;
const DAYS = `(?:${DAYS_RANGE}|${DAYS_LIST})`;
const CLOSED = "(?:tancat|tancada|tancats|tancades)";

const MONTHS: Record<string, number> = {
  gener: 1, febrer: 2, març: 3, abril: 4, maig: 5, juny: 6, juliol: 7, agost: 8, setembre: 9, octubre: 10, novembre: 11, desembre: 12,
  gen: 1, feb: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, oct: 10, nov: 11, des: 12,
};

function monthRange(from: number, to: number): number[] {
  const out: number[] = [];
  for (let m = from; ; m = (m % 12) + 1) {
    out.push(m);
    if (m === to) break;
  }
  return out;
}

const LAST_DAY = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** The season headers the parser knows, as regexes over the normalised text, each giving its months. */
const SEASONS: { re: RegExp; months: (m: RegExpMatchArray) => number[] | null }[] = [
  // "horari d'hivern (1/11 al 31/03):" — must start on the 1st and end on the month's last day.
  {
    re: /(?:horari d'(?:hivern|estiu) )?\((\d{1,2})\/(\d{1,2}) (?:al|fins el|fins al) (\d{1,2})\/(\d{1,2})\):/,
    months: (m) => {
      const [d1, m1, d2, m2] = [m[1], m[2], m[3], m[4]].map(Number) as [number, number, number, number];
      if (d1 !== 1 || m1 < 1 || m1 > 12 || m2 < 1 || m2 > 12 || d2 !== LAST_DAY[m2]) return null;
      return monthRange(m1, m2);
    },
  },
  // "horari d'estiu (mai - oct):"
  {
    re: /(?:horari (?:d')?(?:hivern|estiu)|temporada (?:alta|baixa)) \(([a-zç]+) ?- ?([a-zç]+)\):/,
    months: (m) => (MONTHS[m[1]!] && MONTHS[m[2]!] ? monthRange(MONTHS[m[1]!]!, MONTHS[m[2]!]!) : null),
  },
  // "d'octubre a abril:", "de maig a setembre:"
  {
    re: /d(?:e |')([a-zç]+) a ([a-zç]+):/,
    months: (m) => (MONTHS[m[1]!] && MONTHS[m[2]!] ? monthRange(MONTHS[m[1]!]!, MONTHS[m[2]!]!) : null),
  },
  // "juliol i agost,"
  { re: /([a-zç]+) i ([a-zç]+),/, months: (m) => (MONTHS[m[1]!] && MONTHS[m[2]!] && m[1]!.length > 3 && m[2]!.length > 3 ? [MONTHS[m[1]!]!, MONTHS[m[2]!]!] : null) },
  // "agost:"
  { re: /\b(gener|febrer|març|abril|maig|juny|juliol|agost|setembre|octubre|novembre|desembre):/, months: (m) => [MONTHS[m[1]!]!] },
];

/** Lower case, one kind of space and apostrophe, times as "9:30", sentences split on newlines. */
export function normalise(raw: string): string {
  return raw
    .replace(/[ \t]/g, " ")
    .replace(/[’`]/g, "'")
    .replace(/\r?\n+/g, ". ")
    .toLowerCase()
    .replace(/(\d{1,2})\.(\d{2})(?=\s*h|\s|$|\.)/g, "$1:$2")
    .replace(/(\d{1,2}:\d{2})\s*h\b/g, "$1")
    .replace(/(\d{1,2}:\d{2}) hores\b/g, "$1")
    .replace(/(\d{1,2}:\d{2}) h\b/g, "$1")
    .replace(/(\d{1,2}) h\b/g, "$1h")
    .replace(/\bd'(\d)/g, "de $1")
    .replace(/,(?=\S)/g, ", ")
    .replace(new RegExp(`\\bels (?=${DAY})`, "g"), "")
    .replace(/ +/g, " ")
    .trim();
}

function hhmm(t: string): Hhmm | null {
  const m = /^(\d{1,2})(?::(\d{2}))?h?$/.exec(t);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2] ?? "0");
  if (h > 24 || min > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

function spans(text: string): Interval[] | null {
  const out: Interval[] = [];
  for (const m of text.matchAll(new RegExp(`(${TIME}) a (${TIME})`, "g"))) {
    const a = hhmm(m[1]!);
    const b = hhmm(m[2]!);
    if (!a || !b || a >= b) return null;
    out.push([a, b]);
  }
  for (let i = 1; i < out.length; i++) if (out[i]![0] < out[i - 1]![1]) return null;
  return out.length ? out : null;
}

function dayList(text: string): (number | "holiday")[] | null {
  const range = new RegExp(`^(?:de )?(${DAY}) a (${DAY})$`).exec(text);
  if (range) {
    const a = DAY_WORDS[range[1]!];
    const b = DAY_WORDS[range[2]!];
    if (typeof a !== "number" || typeof b !== "number" || a > b) return null;
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  }
  const words = text.split(/, | i /);
  const out: (number | "holiday")[] = [];
  for (const w of words) {
    const d = DAY_WORDS[w];
    if (d === undefined) return null;
    out.push(d);
  }
  return out;
}

type Clause = { days: (number | "holiday" | "midweek-holiday")[]; intervals: Interval[] };

/** One sentence of a season into clauses ("… de 8:30 a 18:30 i dissabte de 9:00 a 13:00" is two). */
function clauses(sentence: string): Clause[] | null {
  const s = sentence.replace(/^[,.:; ]+|[,.:; ]+$/g, "").trim();
  if (!s) return [];
  if (new RegExp(`^festius intersetmanals ${CLOSED}$`).test(s)) return [{ days: ["midweek-holiday"], intervals: [] }];
  // Split before a new day group (", diumenges …", " i dissabte de …"), but only once the
  // text since the last split has its hours or "tancat": "dissabtes i diumenges de …" stays whole.
  const merged: string[] = [];
  let from = 0;
  const hasHours = new RegExp(`${TIME}|${CLOSED}`);
  for (const m of s.matchAll(new RegExp(`(?:,| i) (?=(?:de )?${DAY}(?:,? |$))`, "g"))) {
    if (!hasHours.test(s.slice(from, m.index))) continue;
    merged.push(s.slice(from, m.index));
    from = m.index! + m[0].length;
  }
  merged.push(s.slice(from));
  const out: Clause[] = [];
  for (const raw of merged) {
    const p = raw.trim();
    const closed = new RegExp(`^(${DAYS}),? ${CLOSED}$`).exec(p);
    if (closed) {
      const days = dayList(closed[1]!);
      if (!days) return null;
      out.push({ days, intervals: [] });
      continue;
    }
    const open = new RegExp(`^(${DAYS}),? (${TIMES})$`).exec(p);
    if (!open) return null;
    const days = dayList(open[1]!);
    const intervals = spans(open[2]!);
    if (!days || !intervals) return null;
    out.push({ days, intervals });
  }
  return out;
}

function emptyWeek(): Interval[][] {
  return Array.from({ length: 7 }, () => []);
}

/** Splits the text at its season headers: [months | null (default), body][]. Null when a header is unusable. */
function seasons(text: string): { months: number[] | null; body: string }[] | null {
  const out: { months: number[] | null; body: string }[] = [];
  let rest = text;
  let current: number[] | null = null;
  for (;;) {
    let first: { index: number; length: number; months: number[] | null } | null = null;
    for (const s of SEASONS) {
      const m = s.re.exec(rest);
      if (m && m.index !== undefined && (!first || m.index < first.index)) first = { index: m.index, length: m[0].length, months: s.months(m) };
    }
    if (!first) {
      out.push({ months: current, body: rest });
      return out;
    }
    if (!first.months) return null;
    out.push({ months: current, body: rest.slice(0, first.index) });
    current = first.months;
    rest = rest.slice(first.index + first.length);
  }
}

/** The text as periods and a holiday rule, or null when any part of it is not understood. */
export function parseHours(raw: string): ParsedHours | null {
  let text = normalise(raw);
  if (!text || /excepte|tret de|només obre|consultar|cita prèvia|\bestiu:|\bhivern:/.test(text)) return null;
  const periods: { months: number[] | null; week: Interval[][] }[] = [];
  let holidays: HolidayRule | null = null;
  // "Tancada a l'agost." — a closed month.
  const closedMonths: number[] = [];
  text = text.replace(/tancada? (?:a l'|el mes d')(agost|juliol)\.?/g, (_, month: string) => {
    closedMonths.push(MONTHS[month]!);
    return "";
  });
  const parts = seasons(text);
  if (!parts) return null;
  for (const part of parts) {
    const sentences = part.body.split(/\.(?=\s|$|[a-zà-ú])/);
    const week = emptyWeek();
    const set: boolean[] = Array.from({ length: 7 }, () => false);
    let any = false;
    for (const sentence of sentences) {
      const cs = clauses(sentence);
      if (!cs) return null;
      for (const c of cs) {
        any = true;
        for (const d of c.days) {
          if (d === "holiday" || d === "midweek-holiday") {
            const rule: HolidayRule = c.intervals.length ? { kind: "hours", intervals: c.intervals } : d === "midweek-holiday" ? { kind: "closed", midweekOnly: true } : { kind: "closed" };
            if (holidays && JSON.stringify(holidays) !== JSON.stringify(rule)) return null;
            holidays = rule;
          } else {
            // A day given hours twice in one season ("De dilluns a dissabte de 9:30 a 13h. Dimecres … de 14:30 a 18h"):
            // added or replaced? Unknown, so refused. "Dilluns tancat" after a range is a plain override.
            if (c.intervals.length && set[d]) return null;
            week[d] = [...c.intervals];
            set[d] = true;
          }
        }
      }
    }
    if (!any) {
      if (part.months !== null) return null;
      continue;
    }
    periods.push({ months: part.months, week });
  }
  for (const m of closedMonths) periods.push({ months: [m], week: emptyWeek() });
  if (!periods.length) return null;
  // Months named twice, or no default while some month is left without hours.
  const named = periods.flatMap((p) => p.months ?? []);
  if (new Set(named).size !== named.length) return null;
  if (!periods.some((p) => p.months === null) && named.length !== 12) return null;
  if (periods.filter((p) => p.months === null).length > 1) return null;
  if (periods.every((p) => p.week.every((d) => d.length === 0))) return null;
  return { periods, holidays };
}

/* -------------------------------------------------------------------------- */
/* Answers                                                                    */
/* -------------------------------------------------------------------------- */

/** Monday-first index of an ISO date. */
export function weekdayIndex(iso: string): number {
  return (new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7;
}

export function periodFor(h: ParsedHours, iso: string): HoursPeriod {
  const month = Number(iso.slice(5, 7));
  return h.periods.find((p) => p.months?.includes(month)) ?? h.periods.find((p) => p.months === null)!;
}

export type DayAnswer =
  /** An ordinary day: the week's hours for that weekday (empty = closed). */
  | { kind: "weekday"; intervals: readonly Interval[] }
  /** A holiday and the text gives a rule for holidays. */
  | { kind: "holiday-rule"; intervals: readonly Interval[] }
  /** A day the text names as closed (Christmas, the town's local holidays). */
  | { kind: "exception"; intervals: readonly Interval[] }
  /** A date the council's page gives its own hours for (Christmas Eve, New Year's Eve). */
  | { kind: "dated"; intervals: readonly Interval[] }
  /** A holiday and the text says nothing about holidays: no answer. */
  | { kind: "holiday-unknown"; weekdayIntervals: readonly Interval[] };

/** What the day is in the town: an ordinary day, a Catalonia-wide holiday or one of its local holidays. */
export type DayKind = "ordinary" | "regional" | "local";

/** The hours of one day, given whether it is a holiday in the town. */
export function dayHours(h: ParsedHours, iso: string, day: DayKind): DayAnswer {
  const weekday = periodFor(h, iso).week[weekdayIndex(iso)] ?? [];
  const dated = h.onDates?.[iso];
  if (dated) return { kind: "dated", intervals: dated };
  if (h.closedOn?.includes(iso.slice(5))) return { kind: "exception", intervals: [] };
  if (day === "local" && h.closedOnLocalHolidays) return { kind: "exception", intervals: [] };
  if (day === "ordinary") return { kind: "weekday", intervals: weekday };
  if (!h.holidays) return { kind: "holiday-unknown", weekdayIntervals: weekday };
  if (h.holidays.kind === "closed" && h.holidays.midweekOnly) {
    const wd = weekdayIndex(iso);
    if (wd === 6) return { kind: "weekday", intervals: weekday };
    if (wd === 5) return { kind: "holiday-unknown", weekdayIntervals: weekday };
  }
  return { kind: "holiday-rule", intervals: h.holidays.kind === "closed" ? [] : h.holidays.intervals };
}

export type NowState =
  | { state: "open"; until: Hhmm }
  | { state: "before"; opens: Hhmm }
  | { state: "between"; reopens: Hhmm }
  | { state: "after" }
  | { state: "closed-all-day" };

/** Where a time of day falls in that day's intervals. */
export function nowState(intervals: readonly Interval[], time: Hhmm): NowState {
  if (!intervals.length) return { state: "closed-all-day" };
  for (const [a, b] of intervals) if (time >= a && time < b) return { state: "open", until: b };
  if (time < intervals[0]![0]) return { state: "before", opens: intervals[0]![0] };
  const next = intervals.find(([a]) => a > time);
  return next ? { state: "between", reopens: next[0] } : { state: "after" };
}
