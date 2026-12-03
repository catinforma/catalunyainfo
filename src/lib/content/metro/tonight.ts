import { addDays, holidayOn, isAranOnly, longDate, shortDate, weekdayIndex, WEEKDAY_NAMES } from "@/lib/content/holidays/calendar";
import type { Locale } from "@/lib/i18n/config";

/**
 * When the Barcelona metro runs on a given day, from TMB's published rules
 * (https://www.tmb.cat/en/barcelona-transport/operating-hours-metro-bus,
 * checked 12 Oct 2026; the same rules the metro-hours guide prints):
 *
 *  - it opens at 5:00, except after a Saturday night, when it never closed;
 *  - it runs all night on Saturdays and on 23 June, 23 September and 31 December;
 *  - it closes at 23:00 on 24 December;
 *  - it closes at 2:00 on Fridays and on the night before a public holiday;
 *  - otherwise it closes at midnight, a weekday holiday included.
 *
 * "Public holiday" here is the Catalonia-wide calendar plus Barcelona's own two
 * local days when the caller passes them; Aran-only days do not count. TMB can
 * change a night at short notice (it closed at midnight on Saturday 3 October
 * 2026 for the weather), so every rendering says so.
 */

export type Close = "midnight" | "two" | "allNight" | "eleven";

export interface MetroDay {
  date: string;
  /** False when the metro has been running since the night before. */
  opensAtFive: boolean;
  close: Close;
}

const ALL_NIGHT = new Set(["06-23", "09-23", "12-31"]);

function isHoliday(iso: string, localHolidays: readonly string[]): boolean {
  const holiday = holidayOn(iso);
  return (holiday !== null && !isAranOnly(iso)) || localHolidays.includes(iso);
}

function closeOn(iso: string, localHolidays: readonly string[]): Close {
  const monthDay = iso.slice(5, 10);
  if (ALL_NIGHT.has(monthDay)) return "allNight";
  if (monthDay === "12-24") return "eleven";
  const weekday = weekdayIndex(iso);
  if (weekday === 6) return "allNight";
  if (weekday === 5 || isHoliday(addDays(iso, 1), localHolidays)) return "two";
  return "midnight";
}

export function metroDay(iso: string, localHolidays: readonly string[] = []): MetroDay {
  return {
    date: iso,
    opensAtFive: closeOn(addDays(iso, -1), localHolidays) !== "allNight",
    close: closeOn(iso, localHolidays),
  };
}

const COPY: Record<
  Locale,
  { today: string; tomorrow: string; opens: string; continues: string; close: Record<Close, string>; caveat: string }
> = {
  ca: {
    today: "Avui, {date}",
    tomorrow: "Demà, {weekday}",
    opens: "el metro obre a les 5:00 i {close}",
    continues: "el metro funciona sense parar des de la nit anterior i {close}",
    close: {
      midnight: "tanca a mitjanit",
      two: "tanca a les 2:00 de la matinada",
      allNight: "no tanca en tota la nit",
      eleven: "tanca a les 23:00",
    },
    caveat: "TMB pot canviar l'horari d'una nit amb poc avís: si publica un altre horari, mana el de TMB.",
  },
  es: {
    today: "Hoy, {date}",
    tomorrow: "Mañana, {weekday}",
    opens: "el metro abre a las 5:00 y {close}",
    continues: "el metro funciona sin parar desde la noche anterior y {close}",
    close: {
      midnight: "cierra a medianoche",
      two: "cierra a las 2:00 de la madrugada",
      allNight: "no cierra en toda la noche",
      eleven: "cierra a las 23:00",
    },
    caveat: "TMB puede cambiar el horario de una noche con poco aviso: si publica otro horario, manda el de TMB.",
  },
  en: {
    today: "Today, {date}",
    tomorrow: "Tomorrow, {weekday}",
    opens: "the metro opens at 5:00 and {close}",
    continues: "the metro has been running since the night before and {close}",
    close: {
      midnight: "closes at midnight",
      two: "closes at 2:00 am",
      allNight: "runs all night",
      eleven: "closes at 23:00",
    },
    caveat: "TMB can change a night's hours at short notice; if it announces different hours, TMB's are the ones that count.",
  },
};

function sentence(day: MetroDay, locale: Locale): string {
  const t = COPY[locale];
  return (day.opensAtFive ? t.opens : t.continues).replace("{close}", t.close[day.close]);
}

/**
 * One day's hours as a sentence of its own ("El metro abre a las 5:00 y cierra
 * a medianoche."), for the "what opens today" lines of the holiday box (plan
 * 2.2, 1 Dec 2026). TMB's rules re-read that day on the same page.
 */
export function metroDaySentence(iso: string, locale: Locale, localHolidays: readonly string[] = []): string {
  const s = sentence(metroDay(iso, localHolidays), locale);
  return `${s.charAt(0).toUpperCase()}${s.slice(1)}.`;
}

/** The two lines the guide prints: today's hours, then tomorrow's, then the caveat. */
export function metroLines(today: string, locale: Locale, localHolidays: readonly string[] = []) {
  const t = COPY[locale];
  const tomorrow = addDays(today, 1);
  return {
    today: `${t.today.replace("{date}", longDate(today, locale))}, ${sentence(metroDay(today, localHolidays), locale)}.`,
    tomorrow: `${t.tomorrow.replace("{weekday}", WEEKDAY_NAMES[locale][weekdayIndex(tomorrow)] ?? "")}, ${sentence(metroDay(tomorrow, localHolidays), locale)}.`,
    caveat: t.caveat,
  };
}

/**
 * The next seven days at a glance, for the box's "next 7 days" fold (3 Dec 2026,
 * lot 35C: GSC 6 Nov-3 Dec has "tomorrow metro timings", "horario metro viernes",
 * "horario metro domingo" and "horari metro divendres" next to the "today"
 * queries; the box answered only today and tomorrow). Same TMB rules as
 * metroDay(), re-read 3 Dec 2026 on
 * https://www.tmb.cat/ca/transport-barcelona/horari-metro-bus ("Divendres i
 * vigílies de festius intersetmanals De 5.00 a 2.00 hores", "Dissabte Inici: a
 * les 5.00 hores; servei continu tota la nit de dissabte a diumenge", "24 de
 * desembre De 5.00 a 23.00 hores", "31 de desembre Servei continu tota la nit
 * de Cap d'Any").
 */
const WEEK_COPY: Record<
  Locale,
  { title: string; open: string; continues: string; close: Record<Close, string>; holiday: string }
> = {
  ca: {
    title: "Els pròxims 7 dies",
    open: "5:00",
    continues: "obert des de la nit anterior",
    close: { midnight: "24:00", two: "2:00", allNight: "tota la nit", eleven: "23:00" },
    holiday: "festiu",
  },
  es: {
    title: "Los próximos 7 días",
    open: "5:00",
    continues: "abierto desde la noche anterior",
    close: { midnight: "24:00", two: "2:00", allNight: "toda la noche", eleven: "23:00" },
    holiday: "festivo",
  },
  en: {
    title: "The next 7 days",
    open: "5:00",
    continues: "running since the night before",
    close: { midnight: "midnight", two: "2:00", allNight: "all night", eleven: "23:00" },
    holiday: "public holiday",
  },
};

export interface MetroWeekRow {
  date: string;
  /** "divendres 4 de desembre" / "Friday 4 December". */
  day: string;
  /** "5:00 – 2:00", "5:00 – tota la nit", "obert des de la nit anterior – 24:00". */
  hours: string;
  holiday: boolean;
}

/** Seven rows from `today`: the day, its opening and closing, and whether it is a holiday. */
export function metroWeek(today: string, locale: Locale, localHolidays: readonly string[] = []): { title: string; rows: MetroWeekRow[] } {
  const t = WEEK_COPY[locale];
  const rows = Array.from({ length: 7 }, (_, i) => {
    const iso = addDays(today, i);
    const day = metroDay(iso, localHolidays);
    const weekday = WEEKDAY_NAMES[locale][weekdayIndex(iso)] ?? "";
    const date = shortDate(iso, locale);
    const holiday = isHoliday(iso, localHolidays);
    return {
      date: iso,
      day: `${weekday} ${date}`,
      hours: `${day.opensAtFive ? t.open : t.continues} – ${t.close[day.close]}`,
      holiday,
    };
  });
  return { title: t.title, rows };
}

/** The word printed after a holiday's hours. */
export function weekHolidayLabel(locale: Locale): string {
  return WEEK_COPY[locale].holiday;
}
