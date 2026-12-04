import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { dateContent } from "../src/lib/programmatic/holidays/dates.ts";
import { EASTER } from "../src/lib/content/batch02/easter-2027.ts";
import { EASTER_MONDAY_2027, EASTER_OWNER_FROM, easterOwnerLine } from "../src/lib/programmatic/spain-2027/day-easter-owner.ts";

/*
 * 4 Dec 2026 (42D): "pasqua 2027" belongs to the Catalonia Easter Monday date page
 * (/ca/festius/dia/29-marc-2027/, 631 impressions vs 240 on /ca/festius/2027/dia/29-marc/).
 * The Spain-wide pages of the three Easter days point to it with the query's words.
 */

test("42D: owner date and the three Spain-wide Easter days match the Easter guide", () => {
  assert.equal(EASTER_MONDAY_2027, EASTER.easterMonday);
  assert.deepEqual([...EASTER_OWNER_FROM], [EASTER.holyThursday, EASTER.goodFriday, EASTER.easterMonday]);
});

test("42D: 'Pasqua 2027 a Catalunya' anchor → the Catalonia Easter Monday date page, ca/es/en", () => {
  const want = {
    ca: { href: "/ca/festius/dia/29-marc-2027/", label: "Pasqua 2027 a Catalunya: és festiu el 29 de març?" },
    es: { href: "/es/festivos/dia/29-marzo-2027/", label: "Pascua 2027 en Cataluña: ¿es festivo el 29 de marzo?" },
    en: { href: "/en/holidays/day/29-march-2027/", label: "Easter 2027 in Catalonia: is 29 March a public holiday?" },
  } as const;
  for (const iso of EASTER_OWNER_FROM) {
    for (const locale of ["ca", "es", "en"] as const) {
      const line = easterOwnerLine(iso, locale);
      assert.ok(line, `${iso} ${locale}`);
      assert.equal(line.href, want[locale].href);
      assert.equal(line.label, want[locale].label);
    }
  }
  for (const iso of ["2027-01-06", "2027-05-17", "2027-04-01"]) assert.equal(easterOwnerLine(iso, "ca"), null, iso);
});

test("42D: the owner page really answers it (shops and schools sections, Easter Sunday in the first line)", () => {
  const c = dateContent(EASTER_MONDAY_2027, "ca");
  assert.match(c.answerNote[0] ?? "", /^Pasqua 2027: el Diumenge de Pasqua és el diumenge 28 de març/);
  const titles = c.sections.map((s) => s.title).join(" | ");
  assert.match(titles, /Obren les botigues/);
  assert.match(titles, /Hi ha escola/);
});

test("42D: the Spain-wide day page renders the line after the where line", () => {
  const days = readFileSync(join(import.meta.dirname, "../src/components/programmatic/spain-2027/days.tsx"), "utf8");
  assert.match(days, /const easterOwner = easterOwnerLine\(iso, locale\);/);
  assert.ok(days.indexOf("{easterOwner ? (") > days.indexOf("{where ? ("), "after the where line");
  assert.ok(days.indexOf("{easterOwner ? (") < days.indexOf("{sections.map((s) =>"), "before the sections");
});
