import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

import { caAl, caDayArticle, caDel, caEl, caElides, caPel, capitalize, dayMonthYear } from "../src/lib/programmatic/holidays/format.ts";
import { dateContent2027 } from "../src/lib/programmatic/holidays/dates-2027.ts";
import { FAIRS } from "../src/lib/programmatic/christmas-fairs/data.ts";
import { factSource } from "../src/lib/programmatic/christmas-fairs/facts.ts";

/**
 * 1 Dec 2026 (queue: "el 1 de desembre" printed in Catalan): before 1 and 11 Catalan elides the article
 * ("l'1 de desembre", "l'11 de setembre"). Read dates are the usual victim, since they are "today": every
 * Catalan "llegit/consultat/verificat/actualitzat/revisat/comprovat/comença el ${…}" goes through caEl.
 */

test("caEl: l'1 and l'11, el for everything else", () => {
  assert.equal(caEl(dayMonthYear("2026-12-01", "ca")), "l'1 de desembre de 2026");
  assert.equal(caEl(dayMonthYear("2026-09-11", "ca")), "l'11 de setembre de 2026");
  assert.equal(caEl(dayMonthYear("2026-12-08", "ca")), "el 8 de desembre de 2026");
  assert.equal(caEl(dayMonthYear("2026-12-10", "ca")), "el 10 de desembre de 2026");
  assert.equal(caEl(dayMonthYear("2026-12-21", "ca")), "el 21 de desembre de 2026");
  assert.equal(caEl("1/12/2026"), "l'1/12/2026");
  assert.equal(caEl("11.12.2026"), "l'11.12.2026");
  assert.equal(caEl("dilluns 1 de juny"), "el dilluns 1 de juny");
  assert.equal(caEl("1.500"), "el 1.500", "mil cinc-cents: no elision");
  assert.equal(caEl("11.000"), "l'11.000", "onze mil");
  assert.equal(caEl("111"), "el 111");
  assert.equal(caEl(1), "l'1");
  assert.equal(caEl("01/12/2026"), "l'01/12/2026");
  assert.equal(caEl("13/11/2026"), "el 13/11/2026");
  for (const iso of ["2026-12-01", "2026-12-11", "2026-12-05"]) assert.equal(caEl(dayMonthYear(iso, "ca")).startsWith("l'"), caDayArticle(iso) === "l'", iso);
});

test("Sabadell's fair, read on 1 December: \"llegit l'1 de desembre\" (es keeps \"el 1\")", () => {
  // 2 Dec 2026: Sabadell was read again (readOn 2 Dec); the elision is still tested on a 1 December read date.
  const read = FAIRS.find((f) => f.id === "org:sabadell-fira-de-santa-llucia")!;
  const fair = { ...read, checked: { ...read.checked!, readOn: "2026-12-01" } };
  const ctx = { calendarReadOn: "2026-11-20" } as Parameters<typeof factSource>[1];
  assert.match(factSource(fair, ctx, "ca"), /llegit l'1 de desembre de 2026$/);
  assert.match(factSource(fair, ctx, "es"), /leído el 1 de diciembre de 2026$/);
});

test("no Catalan read-date template puts a bare \"el \" before an interpolated date", () => {
  const ROOT = join(import.meta.dirname, "..", "src");
  const WORDS =
    /\b(llegit|llegida|llegits|llegides|Llegit|consultat|consultats|consultades|verificat|verificats|verificades|actualitzat|actualitzada|actualització|revisat|revisats|revisades|comprovat|comprovada|comença|es va llegir|en vam llegir) el \$\{/;
  const bad: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.tsx?$/.test(name)) {
        readFileSync(path, "utf8")
          .split("\n")
          .forEach((line, i) => {
            if (WORDS.test(line)) bad.push(`${relative(ROOT, path)}:${i + 1}`);
          });
      }
    }
  };
  walk(ROOT);
  assert.deepEqual(bad, [], "use caEl(...) from holidays/format");
});

/**
 * 2 Dec 2026 (queue, 23B follow-up): the contracted prepositions follow the same rule. "fins a l'1 de gener",
 * "des de l'11 de desembre", "de l'1", "a l'11"; never "fins al 1", "des del 11", "del 1", "al 11". Built with
 * caDel / caAl / caPel from holidays/format ("des del" = `des ${caDel(x)}`, "fins al" = `fins ${caAl(x)}`).
 */
test("caDel / caAl / caPel: de l'1, a l'11, per l'1; del, al, pel for everything else", () => {
  assert.equal(caDel(dayMonthYear("2027-01-01", "ca")), "de l'1 de gener de 2027");
  assert.equal(caDel(dayMonthYear("2026-12-11", "ca")), "de l'11 de desembre de 2026");
  assert.equal(caDel(dayMonthYear("2026-12-08", "ca")), "del 8 de desembre de 2026");
  assert.equal(`fins ${caAl(dayMonthYear("2027-01-01", "ca"))}`, "fins a l'1 de gener de 2027");
  assert.equal(`fins ${caAl(dayMonthYear("2027-01-07", "ca"))}`, "fins al 7 de gener de 2027");
  assert.equal(`des ${caDel(dayMonthYear("2026-12-11", "ca"))}`, "des de l'11 de desembre de 2026");
  assert.equal(`des ${caDel(dayMonthYear("2026-12-21", "ca"))}`, "des del 21 de desembre de 2026");
  assert.equal(caAl("11/12/2026"), "a l'11/12/2026");
  assert.equal(caAl("01/12/2026"), "a l'01/12/2026");
  assert.equal(caDel(1), "de l'1");
  assert.equal(caDel(11), "de l'11");
  assert.equal(caDel(10), "del 10");
  assert.equal(caDel("1.500"), "del 1.500", "mil cinc-cents: no elision");
  assert.equal(caDel("111"), "del 111");
  assert.equal(caDel("dilluns 1 de juny"), "del dilluns 1 de juny", "a weekday first: no elision");
  assert.equal(caPel("1 de maig"), "per l'1 de maig");
  assert.equal(caPel("8 de maig"), "pel 8 de maig");
  assert.equal(capitalize(caDel("1 de desembre")), "De l'1 de desembre");
  assert.equal(caElides("11 %"), true);
  assert.equal(caElides("2026"), false);
});

test("templates: the eve of 1 May and 11 September 2027 elide in Catalan, Spanish keeps \"al 1\"", () => {
  assert.match(JSON.stringify(dateContent2027("2027-04-30", "ca")), /La nit del 30 a l'1 de maig és vigília de festiu/);
  assert.match(JSON.stringify(dateContent2027("2027-09-10", "ca")), /La nit del 10 a l'11 de setembre/);
  assert.match(JSON.stringify(dateContent2027("2027-04-30", "es")), /La noche del 30 al 1 de mayo/);
});

test("no Catalan \"fins al/des del\" + date, and no \"del/al/pel\" + a Catalan date call, outside caDel/caAl", () => {
  const ROOT = join(import.meta.dirname, "..", "src");
  const DATE_CALL = "(?:dayMonth|dayMonthYear|bareDay|dateYear|dayDate|dmy|dm|day|d|D|shortDate|longDate|dueCell|freeDay)\\(";
  // weekdayDay is not listed (3 Dec 2026): it always starts with the weekday name ("dimecres 2"), so "des del dimecres 2" is correct Catalan.
  // "fins al" and "des del" are only Catalan; "del"/"al"/"pel" are Spanish too, so only with an explicit "ca" argument.
  const ALWAYS = new RegExp(`(?:^|[^\\w'])(?:[Ff]ins al|[Dd]es del) \\$\\{${DATE_CALL}`);
  const WITH_CA = new RegExp(`(?:^|[^\\w'])(?:[Dd]el|al|pel) \\$\\{${DATE_CALL}[^()]*"ca"\\)`);
  const bad: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.tsx?$/.test(name)) {
        readFileSync(path, "utf8")
          .split("\n")
          .forEach((line, i) => {
            if (ALWAYS.test(line) || WITH_CA.test(line)) bad.push(`${relative(ROOT, path)}:${i + 1}`);
          });
      }
    }
  };
  walk(ROOT);
  assert.deepEqual(bad, [], "use caDel(...) / caAl(...) from holidays/format");
});
