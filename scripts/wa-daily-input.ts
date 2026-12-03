/**
 * Facts for the nightly WhatsApp-channel agent (scripts/wa-daily.sh), as JSON on stdout.
 *
 * Owner, 30 Nov 2026: "un agent molt senzill a les 12 de la nit" that writes the day's
 * channel post, and the post "ha d'anar canviant, no pot ser sempre el mateix".
 * The agent may only use what this prints: every fact here comes from the same verified
 * data the site shows (holidays, strikes, weekend, seasonal pages), through the same
 * functions as the deterministic post (lib/share/channel-message.ts), which is also
 * printed as the fallback. No live figures: fuel and reservoirs stay on the private
 * channel page, read when it is opened.
 *
 * Run: node --experimental-strip-types --import ./tests/register-alias.mjs scripts/wa-daily-input.ts [YYYY-MM-DD] [historyDir]
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { PATHS as TOOL_PATHS, SEASONAL } from "@/lib/content/home-tools";
import { getMessages } from "@/lib/i18n/index";
import { GUIDES } from "@/lib/programmatic/holidays/links";
import { addDays, weekdayDayMonth } from "@/lib/programmatic/holidays/format";
import { holidayDay, inSeason, nextRegional, strikesListStale, weekday, weekendFor } from "@/lib/programmatic/today/logic";
import { weekendHubPath } from "@/lib/programmatic/weekend/paths";
import { christmasOpeningDays } from "@/lib/content/batch02/shops-sundays";
import { SCHOOL_YEARS } from "@/lib/content/school/calendar";
import { FAIRS, populationRank, townByIne } from "@/lib/programmatic/christmas-fairs/data";
import { channelInput, majorTowns } from "@/lib/share/channel-data";
import { buildChannelMessage } from "@/lib/share/channel-message";

const date = process.argv[2] ?? new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
const historyDir = process.argv[3] ?? "/srv/catalunyainfo/live/canal";
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`bad date ${date}`);

/** One theme per weekday (PLA-10K task 9.6), so the post changes shape through the week. */
const THEMES: Record<number, string> = {
  1: "dilluns: la setmana d'un cop d'ull (festius, vagues i dates dels propers 7 dies)",
  2: "dimarts: un tema pràctic de diners, tràmits o calendari (enllaç a una pàgina de servei del pool)",
  3: "dimecres: el que s'acosta (propers 14 dies) i una pàgina de temporada",
  4: "dijous: el cap de setmana que ve",
  5: "divendres: què passa aquest cap de setmana i el que cal saber abans de dilluns",
  6: "dissabte: una sortida o pàgina de temporada",
  0: "diumenge: la setmana que ve (dilluns-diumenge)",
};

const input = channelInput(date);
const base = buildChannelMessage(input);
const holidays = input.holidays;
const major = majorTowns();

const upcoming: { date: string; when: string; facts: string[] }[] = [];
for (let i = 1; i <= 14; i++) {
  const d = addDays(date, i);
  const day = holidayDay(d, holidays);
  const facts: string[] = [];
  if (day.regionalKnown && day.regional) facts.push(`festiu a tot Catalunya: ${day.regional.n}${day.regional.xa ? " (a l'Aran, no)" : ""}`);
  if (day.localKnown) {
    const big = day.local.filter((p) => major.has(p.n)).map((p) => p.n);
    if (big.length > 0) facts.push(`festa local a ${big.join(", ")}${day.local.length > big.length ? ` i ${day.local.length - big.length} municipis més` : ""}`);
  }
  if (!strikesListStale(date, input.strikesAsOf)) {
    for (const s of input.strikes) if (!s.indefinite && s.dates.includes(d) && !s.dates.includes(addDays(d, -1))) facts.push(`comença: ${s.title} (${s.ms})`);
  }
  if (facts.length) upcoming.push({ date: d, when: weekdayDayMonth(d, "ca"), facts });
}

/** Dated facts from other verified data the site shows (30 Nov 2026), each with the page that carries it. */
const dated: { date: string; when: string; fact: string; path: string }[] = [];
const inWindow = (d: string, days: number) => d > date && d <= addDays(date, days);
for (const d of christmasOpeningDays()) {
  if (d >= date && d <= addDays(date, 7)) dated.push({ date: d, when: weekdayDayMonth(d, "ca"), fact: "les botigues de Barcelona poden obrir (dia d'obertura comercial autoritzat)", path: "/ca/guies/botigues-obertes-festius-catalunya/" });
}
for (const y of SCHOOL_YEARS) {
  const [from, to] = y.christmas;
  if (inWindow(from, 14)) dated.push({ date: from, when: weekdayDayMonth(from, "ca"), fact: `comencen les vacances de Nadal a l'escola a Catalunya (fins al ${weekdayDayMonth(to, "ca")}, inclòs)`, path: "/ca/guies/calendari-escolar-catalunya/" });
  if (inWindow(to, 7)) dated.push({ date: to, when: weekdayDayMonth(to, "ca"), fact: "últim dia de vacances de Nadal a l'escola a Catalunya", path: "/ca/guies/calendari-escolar-catalunya/" });
}
const fairs = FAIRS.filter((f) => f.start >= date && f.start <= addDays(date, 7))
  .map((f) => ({ f, town: townByIne(f.ine) }))
  .filter((x) => x.town)
  .sort((a, b) => populationRank(a.f.ine) - populationRank(b.f.ine))
  .slice(0, 5);
for (const { f, town } of fairs) {
  const span = f.end === f.start ? weekdayDayMonth(f.start, "ca") : `del ${weekdayDayMonth(f.start, "ca")} al ${weekdayDayMonth(f.end, "ca")}`;
  dated.push({ date: f.start, when: weekdayDayMonth(f.start, "ca"), fact: `${f.name} a ${town!.name} (${span})`, path: `/ca/fires-de-nadal/${town!.slug}/` });
}
dated.sort((a, b) => a.date.localeCompare(b.date));

const tools = getMessages("ca").home.tools as unknown as Record<string, { title?: string; desc?: string }>;
const pool: { path: string; title: string; desc: string; seasonal: boolean }[] = [];
for (const s of SEASONAL) {
  const label = tools[s.key];
  if (inSeason(date, s.from, s.to) && label?.title && label.desc) pool.push({ path: `/ca/${TOOL_PATHS[s.key].ca}/`, title: label.title, desc: label.desc, seasonal: true });
}
const evergreen: [string, string, string][] = [
  ["/ca/avui/", "Avui a Catalunya", "el dia punt per punt: festius, vagues, temps i dades"],
  [GUIDES.holidayToday.ca, "És festiu avui?", "on és festiu avui i demà, municipi per municipi"],
  [GUIDES.strikes.ca, "Vagues a Catalunya", "les vagues convocades, dia a dia, amb els serveis mínims"],
  [GUIDES.bridges2027.ca, "Ponts del 2027", "els ponts de l'any que ve i quins dies demanar"],
  ["/ca/festius/", "Festius per municipi", "els festius locals de cada municipi"],
  ["/ca/calculadores/", "Calculadores", "sou net, atur, pensions, lloguer i més"],
  [weekendHubPath("ca"), "Cap de setmana", "fires i mercats per zones"],
];
for (const [path, title, desc] of evergreen) pool.push({ path, title, desc, seasonal: false });

const history: { date: string; lines: string[] }[] = [];
try {
  for (const f of readdirSync(historyDir).filter((n) => /^\d{4}-\d{2}-\d{2}\.txt$/.test(n) && n.slice(0, 10) < date).sort().slice(-14)) {
    history.push({ date: f.slice(0, 10), lines: readFileSync(join(historyDir, f), "utf8").split("\n").filter(Boolean) });
  }
} catch {
  /* first night: no history yet */
}

const dow = weekday(date);
const span = dow >= 4 || dow === 0 ? weekendFor(date, holidays) : null;
const next = nextRegional(date, holidays);

process.stdout.write(
  JSON.stringify(
    {
      date,
      weekday: weekdayDayMonth(date, "ca"),
      theme: THEMES[dow],
      header: `*Avui a Catalunya* · ${weekdayDayMonth(date, "ca")}`,
      todayFacts: base.lines.slice(1).filter((l) => !l.startsWith("👉") && !l.startsWith("💡") && !l.startsWith("🗓️") && !l.startsWith("Cap de setmana")),
      mainLink: base.notable ? { path: base.link.replace(/^https:\/\/www\.catalunyainfo\.com/, "").split("?")[0], why: "el fet principal del dia" } : null,
      upcoming14: upcoming,
      datedFacts: dated,
      nextRegionalHoliday: next ? { name: next.day.n, when: weekdayDayMonth(next.day.d, "ca"), inDays: next.inDays } : null,
      weekend: span ? { from: weekdayDayMonth(span.from, "ca"), to: weekdayDayMonth(span.to, "ca"), long: span.long } : null,
      linkPool: pool,
      history,
      fallback: base.text,
      warnings: base.warnings,
    },
    null,
    1,
  ),
);
