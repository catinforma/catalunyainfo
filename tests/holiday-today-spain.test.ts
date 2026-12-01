import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/**
 * Plan item 2.2 (1 Dec 2026, worker 22A): "¿Es festivo hoy / mañana?" for all
 * of Spain on the holiday box (/es/guias/es-festivo-hoy-cataluna/ and its
 * ca/en twins), with what opens today: shops, the Barcelona metro, schools.
 */

const ROOT = join(import.meta.dirname, "..");
const { spainHolidayOn, spainLine, openTodayLines, schoolLine, OPEN_TODAY_UI } = await import("../src/lib/content/holidays/today-extras.ts");

type L = "ca" | "es" | "en";
const LOCALES: L[] = ["ca", "es", "en"];

test("Spain: 7 Dec 2026 is a holiday where the BOE's substitution row marks it (BOE-A-2025-21667), not in Catalonia", () => {
  const d = spainHolidayOn("2026-12-07")!;
  assert.deepEqual(d.regions, ["AN", "AR", "AS", "CB", "CL", "EX", "MD", "MC", "RI", "ML"]);
  const es = spainLine("2026-12-07", "tomorrow", "es")!;
  assert.match(es.text, /^Mañana es festivo en Andalucía, .+; en el resto de España es laborable\.$/);
  assert.match(es.link!.href, /^\/es\//);
});

test("Spain: 3 Dec 2026 is Navarra's shared local day; 1 Dec none; 8 Dec everywhere; 2028 says nothing", () => {
  assert.deepEqual(spainHolidayOn("2026-12-03")!.regions, ["NC"]);
  assert.match(spainLine("2026-12-03", "today", "es")!.text, /^Hoy es festivo solo en (la )?(Comunidad Foral de )?Navarra/);
  assert.match(spainLine("2026-12-01", "today", "ca")!.text, /^Avui no és festiu a cap comunitat/);
  assert.equal(spainLine("2026-12-08", "today", "en")!.text, "Today is a public holiday all over Spain.");
  assert.equal(spainLine("2028-01-03", "today", "es"), null);
  // A 2027 day with a Spain page links it.
  assert.equal(spainLine("2027-03-19", "today", "es")!.link!.href, "/es/festivos/2027/dia/19-marzo/");
});

test("what opens: three lines (shops, metro, schools) in every language, each with its guide", () => {
  for (const locale of LOCALES) {
    const lines = openTodayLines("2026-12-02", locale);
    assert.equal(lines.length, 3, locale);
    for (const l of lines) assert.ok(l.label && l.text && l.href.startsWith(`/${locale}/`) && l.linkLabel, `${locale} ${l.label}`);
    assert.ok(OPEN_TODAY_UI[locale].title && OPEN_TODAY_UI[locale].note);
  }
  // Inside the Barcelona shops window: the dated Barcelona answer.
  assert.match(openTodayLines("2026-12-02", "es")[0]!.text, /^Hoy, miércoles, 2 de diciembre de 2026/);
  // Outside it (a 2027 Sunday): the law's rule.
  assert.match(openTodayLines("2027-02-07", "es")[0]!.text, /^Es domingo o festivo/);
  // Metro: 7 Dec 2026 is the night before a holiday (to 2:00); 8 Dec closes at midnight.
  assert.match(openTodayLines("2026-12-07", "es")[1]!.text, /^El metro abre a las 5:00 y cierra a las 2:00/);
  assert.match(openTodayLines("2026-12-08", "en")[1]!.text, /^The metro opens at 5:00 and closes at midnight\.$/);
});

test("schools: the general calendar's answer (Ordre EDF/66/2026)", () => {
  assert.match(schoolLine("2026-12-02", "es")!.text, /^Es día lectivo/);
  assert.match(schoolLine("2026-12-08", "es")!.text, /^No hay clase: es festivo en toda Cataluña\.$/);
  assert.match(schoolLine("2026-12-05", "en")!.text, /weekend/);
  assert.equal(schoolLine("2026-12-23", "ca")!.text, "No hi ha classe: vacances de Nadal fins al 7 de gener, inclòs.");
  assert.match(schoolLine("2027-07-15", "es")!.text, /vacaciones de verano; el curso 2027-2028 empieza el 8 de septiembre/);
  assert.equal(schoolLine("2030-01-10", "es"), null);
});

test("the box prints the Spain line in its facts and the what-opens block after the local towns", () => {
  const src = readFileSync(join(ROOT, "src/components/blocks/HolidayToday.tsx"), "utf8");
  assert.match(src, /<dt>\{openUi\.spain\}<\/dt>/);
  assert.ok(src.indexOf("openUi.spain") < src.indexOf('className="ci-today-local"'), "Spain in the facts, before the local block");
  assert.ok(src.indexOf('className="ci-today-local"') < src.indexOf("{openUi.title}"), "what opens after the local block");
  assert.ok(src.indexOf("{openUi.title}") < src.indexOf("ci-today-find"));
  assert.match(src, /openTodayLines\(today, locale, barcelonaLocal\)/);
});
