import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

import { caDayArticle, caEl, dayMonthYear } from "../src/lib/programmatic/holidays/format.ts";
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
  const fair = FAIRS.find((f) => f.id === "org:sabadell-fira-de-santa-llucia")!;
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
