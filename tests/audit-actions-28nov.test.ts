import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { addDays, holidayOn, todayInCatalonia } from "../src/lib/content/holidays/calendar.ts";
import { buildBody as buildHolidayTodayBody } from "../src/lib/content/holidays/today-publish.ts";
import { DAY_DEPENDENT_BLOCKS } from "../src/lib/content/day-dependent.ts";
import { dayDependentText } from "../src/lib/content/day-dependent-text.ts";
import { resolveDateWindows } from "../src/lib/content/date-window.ts";
import { blockSchema } from "../src/lib/content/blocks.ts";
import { LOCAL_MONDAY_7 } from "../src/lib/content/batch02/december-bridge.ts";
import { MARATO } from "../src/lib/content/batch02/marato.ts";
import { PURISIMA_ANCHOR, PURISIMA_LINK_REMOVE_BY, PURISIMA_LINK_UNTIL, purisimaLine } from "../src/lib/content/batch02/purisima-link.ts";
import { b2href } from "../src/lib/content/batch02/shared.ts";
import { STRIKE_TOMORROW_ANCHOR, STRIKE_TOMORROW_ID, strikeTomorrowHref } from "../src/lib/content/batch02/strike-tomorrow-link.ts";
import { STRIKES_AS_OF, buildStrikesBody, liveStrikesDescription, strikeTomorrowLine, strikesDescription } from "../src/lib/content/batch02/strikes.ts";
import { buildStrikesSpainBody } from "../src/lib/content/batch02/strikes-spain.ts";
import { answerFirstLayout } from "../src/lib/layout/answer-first.ts";
import { GUIDES } from "../src/lib/programmatic/holidays/links.ts";
import { SNAPSHOT } from "../src/lib/programmatic/holidays/data.ts";
import { maratoWeekendNote } from "../src/lib/programmatic/weekend/marato-note.ts";

/*
 * SEO audit 2026-11-28, actions 3-8 (worker 13A; docs/SEO_EXPERIMENTS.md, 28 Nov 2026 entry).
 */

const LOCALES = ["ca", "es", "en"] as const;
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

/* ------------------------------------------------------- 3. strikes ----- */

test("strikes hub: the body's first H2 is the 'tomorrow' question, answered by the day-dependent block; key facts stay the summary", () => {
  const expected = { ca: "Hi ha vaga demà a Catalunya?", es: "¿Hay huelga mañana en Cataluña?", en: "Is there a strike tomorrow in Catalonia?" };
  for (const locale of LOCALES) {
    const body = buildStrikesBody(locale);
    const first = body.findIndex((block) => block.type === "heading" && block.level === 2);
    const heading = body[first]!;
    assert.ok(heading.type === "heading");
    assert.equal(heading.text, expected[locale]);
    assert.equal(heading.id, STRIKE_TOMORROW_ID[locale]);
    assert.equal(body[first + 1]?.type, "strikeTomorrow");
    assert.ok(blockSchema.safeParse(body[first + 1]).success, "the block is in the schema");
    // The answer-first summary still takes the key facts (they come before the new H2).
    assert.equal(answerFirstLayout(body, locale).summary?.kind, "keyFacts");
  }
  assert.ok(DAY_DEPENDENT_BLOCKS.includes("strikeTomorrow"), "the nightly cron re-renders the hub");
  for (const locale of LOCALES) assert.ok(dayDependentText({ type: "strikeTomorrow" } as never, locale).length > 20);
});

test("strikes hub: the tomorrow line names the day after the render day, from the strike data only", () => {
  const es = strikeTomorrowLine("es", "2026-11-28");
  assert.match(es, /^\*\*Mañana, domingo 29 de noviembre de 2026:\*\* no hay ninguna huelga general ni de transporte/);
  assert.match(es, /Fuentes oficiales revisadas el /);
  assert.match(strikeTomorrowLine("ca", "2026-11-28"), /^\*\*Demà, diumenge 29 de novembre de 2026:\*\*/);
  assert.match(strikeTomorrowLine("en", "2026-11-28"), /^\*\*Tomorrow, Sunday 29 November 2026:\*\*/);
  // The 26N education strike, the day before it (the data, not new facts).
  assert.match(strikeTomorrowLine("es", "2026-11-25"), /huelga en la educación/);
  // Always tomorrow of the day passed in.
  for (const day of ["2026-12-01", "2026-12-31"]) {
    const next = addDays(day, 1);
    assert.ok(strikeTomorrowLine("es", day).includes(String(Number(next.slice(8, 10)))), day);
  }
});

test("strikes hub: the description is read from the render day (a finished strike drops out the day after its last day)", () => {
  for (const locale of LOCALES) {
    // Never earlier than the list's own as-of day.
    assert.equal(liveStrikesDescription(locale, "2026-01-01"), strikesDescription(locale, STRIKES_AS_OF));
    const after = liveStrikesDescription(locale, "2026-11-29");
    assert.doesNotMatch(after, /SMU/, `${locale}: ${after}`);
    assert.ok(after.length <= 155, after);
  }
  assert.match(read("src/lib/content/live-title.ts"), /block\.type === "strikeTomorrow"\)\) return liveStrikesDescription\(locale, todayInCatalonia\(\)\)/);
});

test("strikes: three pages link the hub's 'tomorrow' answer in the searched words", () => {
  for (const locale of LOCALES) {
    assert.ok(strikeTomorrowHref(locale).endsWith(`#${STRIKE_TOMORROW_ID[locale]}`));
    const spain = JSON.stringify(buildStrikesSpainBody(locale));
    assert.ok(spain.includes(`[${STRIKE_TOMORROW_ANCHOR[locale]}](${b2href("strikes", locale)})`), `${locale} Spain hub`);
  }
  assert.match(read("src/components/HomeTools.tsx"), /href=\{strikeTomorrowHref\(locale\)\}/);
  assert.match(read("src/components/programmatic/today/TodayPage.tsx"), /\{ label: STRIKE_TOMORROW_ANCHOR\[locale\], href: strikeTomorrowHref\(locale\) \}/);
});

/* ---------------------------------------------------- 4-5. Purísima ----- */

test("Purísima line: the bridge guide's facts (Tue 8 everywhere, Mon 7 in 43 towns), linked in the searched words", () => {
  assert.equal(new Date("2026-12-08T12:00:00Z").getUTCDay(), 2, "8 Dec 2026 is a Tuesday");
  assert.ok(holidayOn("2026-12-08"), "8 Dec 2026 is a Catalonia-wide holiday");
  const monday7 = SNAPSHOT.municipalities.filter((m) => m.local.includes("2026-12-07")).length;
  assert.equal(LOCAL_MONDAY_7.municipalities, monday7);
  for (const locale of LOCALES) {
    const line = purisimaLine(locale);
    assert.ok(line.includes(`[${PURISIMA_ANCHOR[locale]}](${GUIDES.decemberBridge[locale]})`), line);
    assert.ok(line.includes(String(monday7)) && line.includes("2026"), line);
  }
  assert.match(read("src/components/programmatic/holidays/HubPage.tsx"), /purisimaLine\(locale\)/);
  assert.match(read("src/components/programmatic/holidays/EnglishHubPage.tsx"), /purisimaLine\("en"\)/);
});

test("Purísima line on 'Is today a holiday?': inside a date window that closes after Tuesday 8 December", () => {
  for (const locale of LOCALES) {
    const body = buildHolidayTodayBody(locale);
    const shown = JSON.stringify(resolveDateWindows(body, new Date("2026-12-08T22:00:00Z")));
    const gone = JSON.stringify(resolveDateWindows(body, new Date(PURISIMA_LINK_UNTIL)));
    assert.ok(shown.includes(GUIDES.decemberBridge[locale]) && !gone.includes(PURISIMA_ANCHOR[locale]), locale);
  }
});

test("Purísima line: DATE GUARD, the static holiday hubs must drop it by 10 Dec 2026", () => {
  assert.ok(
    todayInCatalonia() < PURISIMA_LINK_REMOVE_BY,
    "The 8 Dec bridge is over: remove purisimaLine from HubPage.tsx and EnglishHubPage.tsx (and the module, once today-publish's window is gone), then this test.",
  );
});

/* -------------------------------------------------------- 7. Marató ----- */

test("weekend pages: the 12-13 Dec window names La Marató and links its guide; other weekends do not", () => {
  assert.equal(MARATO.date, "2026-12-13");
  assert.equal(new Date(`${MARATO.date}T12:00:00Z`).getUTCDay(), 0, "a Sunday");
  for (const locale of ["ca", "es", "en"] as const) {
    const note = maratoWeekendNote({ from: "2026-12-12", to: "2026-12-13" }, locale);
    assert.ok(note && note.href === b2href("marato", locale) && /13/.test(note.text), locale);
    assert.equal(maratoWeekendNote({ from: "2026-12-05", to: "2026-12-08" }, locale), null);
    assert.equal(maratoWeekendNote({ from: "2026-12-19", to: "2026-12-20" }, locale), null);
  }
  assert.match(read("src/components/programmatic/weekend/parts.tsx"), /maratoWeekendNote\(window, locale\)/);
});
