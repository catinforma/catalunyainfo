import assert from "node:assert/strict";
import { test } from "node:test";

import { slugifyAnchor } from "../src/lib/content/blocks.ts";
import {
  BARCELONA_HEADING,
  BCN_MERCE,
  EASTER,
  EASTER_2027,
  EASTER_BARCELONA_READ,
  EASTER_BARCELONA_REREAD_BY,
  METRO_HEADING,
  SHOPS_HEADING,
  barcelonaBlocks,
  barcelonaFreeNextToEaster,
  barcelonaWhitBridge,
  easterSources,
  schoolEdges,
} from "../src/lib/content/batch02/easter-2027.ts";
import { FREE_DAYS_TOWNS } from "../src/lib/content/batch02/school-free-days-towns.ts";
import { addDays, weekdayIndex } from "../src/lib/content/holidays/calendar.ts";
import { LOCALES, type Locale } from "../src/lib/i18n/config.ts";
import { municipalityPath } from "../src/lib/programmatic/holidays/paths.ts";

/**
 * 1 Dec 2026 (worker 21B-2, PLA-10K 5.4): "Semana Santa 2027 en Barcelona" on
 * the Easter guide (ca/es/en, body only). Sources read 1 Dec 2026: the
 * Ajuntament's holiday calendar («el 2027 hi ha 14 festius, entre els quals
 * s'inclouen el 17 de maig i el 24 de setembre com a festius locals»), Ordre
 * EDF/66/2026 (break 20-29 March; art. 1, Consorci d'Educació in Barcelona),
 * the CEMB proposal («Divendres, 14 de maig de 2027 (festivitat 2a Pasqua)»).
 */

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
type Raw = { type: string; text?: string };
const blocksOf = (locale: Locale) => EASTER_2027.editions[locale].blocks as unknown as Raw[];
const headings = (locale: Locale) => blocksOf(locale).filter((b) => b.type === "heading").map((b) => b.text ?? "");

test("date guard: re-read Barcelona's holiday calendar and the CEMB proposal before the Easter peak", () => {
  assert.ok(EASTER_BARCELONA_READ < EASTER_BARCELONA_REREAD_BY);
  assert.ok(
    today() < EASTER_BARCELONA_REREAD_BY,
    `From ${EASTER_BARCELONA_REREAD_BY}: re-read https://ajuntament.barcelona.cat/calendarifestius/ca/ (2027 local days) and the CEMB free-days proposal (FREE_DAYS_TOWNS "barcelona"), then move EASTER_BARCELONA_READ and EASTER_BARCELONA_REREAD_BY in easter-2027.ts.`,
  );
});

test("the Barcelona H2 sits after the Holy Thursday question and before the regions, in every language", () => {
  const thursday: Record<Locale, RegExp> = { ca: /^El Dijous Sant/, es: /^¿El Jueves Santo/, en: /^Is Maundy Thursday/ };
  const regions: Record<Locale, RegExp> = { ca: /per comunitats/, es: /por comunidades/, en: /across Spain/ };
  for (const locale of LOCALES) {
    const h = headings(locale);
    const i = h.indexOf(BARCELONA_HEADING[locale]);
    assert.ok(i > 0, `${locale}: no Barcelona heading`);
    assert.match(h[i - 1]!, thursday[locale], locale);
    assert.match(h[i + 1]!, regions[locale], locale);
    assert.equal(h.filter((x) => x === BARCELONA_HEADING[locale]).length, 1, locale);
  }
});

test("the CEMB bridge is computed from the free-days row: Friday 14 May + Whit Monday 17 May = 4 days", () => {
  const row = FREE_DAYS_TOWNS.find((t) => t.slug === "barcelona");
  assert.ok(row, "Barcelona's free-days row is gone: rewrite the school sentence");
  const bridge = barcelonaWhitBridge();
  assert.deepEqual(bridge, { from: "2027-05-14", to: "2027-05-17", days: 4 });
  assert.ok(row.days.includes(bridge!.from));
  assert.equal(weekdayIndex(bridge!.from), 5);
  assert.equal(addDays(bridge!.from, 3), EASTER.whitMonday);
  // The order forbids free days inside the break; none sits on its edges either.
  assert.deepEqual(barcelonaFreeNextToEaster(), []);
  const { lastClass, back } = schoolEdges();
  for (const day of row.days) assert.ok(day < EASTER.schoolFrom || day > EASTER.schoolTo, day);
  assert.ok(!row.days.includes(lastClass) && !row.days.includes(back));
});

test("the section's words: holidays, the city's local days, schools, shops and metro, with working links (ca/es/en)", () => {
  const expect: Record<Locale, string[]> = {
    ca: [
      "**Divendres Sant, divendres 26 de març**",
      "**Dilluns de Pasqua, dilluns 29 de març**",
      "són el dilluns 17 de maig (Pasqua Granada) i el divendres 24 de setembre (La Mercè)",
      "del dissabte 20 de març al dilluns 29 de març, tots dos inclosos",
      "es torna el dimarts 30 de març",
      "Consorci d'Educació de Barcelona",
      "fa 4 dies sense classe, del divendres 14 de maig al dilluns 17 de maig",
      "La nit del dissabte 27 de març al diumenge 28 de març, el metro no tanca",
    ],
    es: [
      "**Viernes Santo, viernes 26 de marzo**",
      "**Lunes de Pascua, lunes 29 de marzo**",
      "son el lunes 17 de mayo (Pascua Granada) y el viernes 24 de septiembre (La Mercè)",
      "del sábado 20 de marzo al lunes 29 de marzo, ambos incluidos",
      "se vuelve el martes 30 de marzo",
      "Consorci d'Educació de Barcelona",
      "deja 4 días sin clase, del viernes 14 de mayo al lunes 17 de mayo",
      "La noche del sábado 27 de marzo al domingo 28 de marzo, el metro no cierra",
    ],
    en: [
      "**Good Friday, Friday 26 March**",
      "**Easter Monday, Monday 29 March**",
      "they are Monday 17 May (Whit Monday, Pasqua Granada) and Friday 24 September (La Mercè)",
      "Saturday 20 March to Monday 29 March, both included",
      "classes restart on Tuesday 30 March",
      "Consorci d'Educació de Barcelona",
      "makes 4 days without school, Friday 14 May to Monday 17 May",
      "the metro runs all night",
    ],
  };
  assert.equal(BCN_MERCE, "2027-09-24");
  for (const locale of LOCALES) {
    const text = barcelonaBlocks(locale).map((b) => (b as Raw).text ?? "").join("\n");
    for (const words of expect[locale]) assert.ok(text.includes(words), `${locale}: missing «${words}»`);
    // In-page jumps land on the headings the page really has.
    const h = headings(locale);
    for (const heading of [SHOPS_HEADING[locale], METRO_HEADING[locale]]) {
      assert.ok(h.includes(heading), `${locale}: heading «${heading}» not on the page`);
      assert.ok(text.includes(`](#${slugifyAnchor(heading)})`), `${locale}: no jump to «${heading}»`);
    }
    assert.ok(text.includes(`](${municipalityPath(locale, "barcelona")})`), `${locale}: Barcelona holidays link`);
    assert.ok(!/undefined|NaN/.test(text), locale);
  }
});

test("the CEMB proposal is listed once among the sources", () => {
  const row = FREE_DAYS_TOWNS.find((t) => t.slug === "barcelona")!;
  assert.equal(easterSources().filter((s) => s.url === row.url).length, 1);
});
