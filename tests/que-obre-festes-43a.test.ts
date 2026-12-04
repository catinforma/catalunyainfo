import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/**
 * Worker 43A (4 Dec 2026): "què obre i què tanca" on the date pages of 24, 25,
 * 26 and 31 December 2026 and 1, 5 and 6 January 2027 (ca/es/en), from the
 * modules that own each fact (christmas-opens.ts). TMB's and the ATM's
 * 2026-27 Christmas notes came out that day and are filled in
 * christmas-transport.ts; Rodalies had published nothing.
 */

const ROOT = join(import.meta.dirname, "..");
const { CHRISTMAS_OPENS_CHECKED, CHRISTMAS_OPENS_DAYS, christmasOpensBlock, christmasOpensRereadDue } = await import("../src/lib/programmatic/holidays/christmas-opens.ts");
const { ANNOUNCED_2026_27, TMB_2026_27_URL, ATM_2026_27_URL, TRANSPORT_URLS } = await import("../src/lib/content/batch02/christmas-transport.ts");
const { CHRISTMAS_SOURCES } = await import("../src/lib/content/batch02/shops-christmas.ts");
const { BOQUERIA_IMMB_URL } = await import("../src/lib/content/batch02/family-markets.ts");
const { dateContent } = await import("../src/lib/programmatic/holidays/dates.ts");

type L = "ca" | "es" | "en";
const LOCALES: L[] = ["ca", "es", "en"];
const CLOSED = ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"];
const OFFICIAL = /(^|\.)(tmb\.cat|atm\.cat|govern\.cat|gencat\.cat|barcelona\.cat|boe\.es|fgc\.cat|renfe\.com)$/;
const item = (iso: string, locale: L, what: RegExp) => christmasOpensBlock(iso, locale)!.items.find((i: { what: string }) => what.test(i.what));

test("the block is on the seven Christmas, New Year and Reis date pages only, in ca/es/en", () => {
  assert.deepEqual([...CHRISTMAS_OPENS_DAYS], ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-05", "2027-01-06"]);
  for (const locale of LOCALES) {
    for (const iso of CHRISTMAS_OPENS_DAYS) assert.ok(christmasOpensBlock(iso, locale), `${locale} ${iso}`);
    for (const iso of ["2026-12-08", "2026-12-27", "2027-12-25", "2027-01-07"]) assert.equal(christmasOpensBlock(iso, locale), null, `${locale} ${iso}`);
  }
  assert.equal(christmasOpensBlock("2026-12-26", "es")!.question, "¿Abren las tiendas el 26 de diciembre?");
  assert.equal(christmasOpensBlock("2026-12-31", "es")!.question, "¿Abren las tiendas el 31 de diciembre?");
  assert.equal(christmasOpensBlock("2027-01-01", "ca")!.question, "Obren les botigues l'1 de gener?");
});

test("shops: the retail law's closing days say no, with the BOE text; working days say yes, with the DOGC resolution and the towns", () => {
  for (const locale of LOCALES) {
    for (const iso of CLOSED) {
      const b = christmasOpensBlock(iso, locale)!;
      assert.match(b.answer.before, /^No\b/, `${locale} ${iso}`);
      assert.equal(b.answer.source.href, CHRISTMAS_SOURCES.retailLaw.url);
      assert.match(b.answer.after, /37/, `${locale} ${iso}: the exempt shops`);
    }
    // 25 and 26 December: back on Sunday 27th, except the one town that swapped it.
    for (const iso of ["2026-12-25", "2026-12-26"]) assert.match(christmasOpensBlock(iso, locale)!.answer.after, /27.*Gironella/, `${locale} ${iso}`);
    assert.match(christmasOpensBlock("2026-12-26", locale)!.answer.before, /Aran|Arán/, `${locale}: Aran closes too`);
    assert.match(christmasOpensBlock("2027-01-01", locale)!.answer.after, /EMT\/89\/2026/, `${locale}: 3 January 2027`);
    for (const iso of ["2026-12-24", "2026-12-31", "2027-01-05"]) assert.match(christmasOpensBlock(iso, locale)!.answer.before, /^(Sí|Yes):/, `${locale} ${iso}`);
    const eve = christmasOpensBlock("2026-12-24", locale)!;
    assert.equal(eve.answer.source.href, CHRISTMAS_SOURCES.resolution2026.url);
    assert.match(eve.answer.before, /Copons/, `${locale}: the local-holiday towns`);
    const nye = christmasOpensBlock("2026-12-31", locale)!;
    assert.match(nye.answer.after, /Centelles/, `${locale}: Centelles chose the 31st as an opening day`);
    assert.doesNotMatch(nye.answer.before, /Centelles/, `${locale}: Centelles is not among the closed`);
    assert.equal(christmasOpensBlock("2027-01-05", locale)!.answer.source.href, CHRISTMAS_SOURCES.holidays2027.url);
  }
});

test("La Boqueria: its hours on working days; on a holiday, the four days it opens this season", () => {
  assert.match(BOQUERIA_IMMB_URL, /^https:\/\/ajuntament\.barcelona\.cat\/mercats\//);
  for (const locale of LOCALES) {
    for (const iso of ["2026-12-24", "2026-12-31", "2027-01-05"]) assert.match(item(iso, locale, /Merca|market/)!.text, /8:00.*20:30/, `${locale} ${iso}`);
    for (const iso of CLOSED) assert.match(item(iso, locale, /Merca|market/)!.text, /^(No |It is not)/, `${locale} ${iso}`);
  }
});

test("transport: TMB's and the ATM's 4 Dec 2026 notes where they cover the day, TMB's standing rules on 6 January, Rodalies pending", () => {
  assert.equal(ANNOUNCED_2026_27.metro!.url, TMB_2026_27_URL);
  assert.equal(ANNOUNCED_2026_27.tram!.url, ATM_2026_27_URL);
  for (const locale of LOCALES) {
    const metro24 = item("2026-12-24", locale, /[Mm]etro/)!;
    assert.match(metro24.text, /23:00/);
    assert.equal(metro24.link!.href, TMB_2026_27_URL);
    assert.match(item("2026-12-24", locale, /Bus de TMB|TMB buses/)!.text, /22:00/);
    assert.match(item("2026-12-26", locale, /[Mm]etro/)!.text, /(tota la nit|toda la noche|all night)/, `${locale}: Saturday 26th, all night`);
    const metro6 = item("2027-01-06", locale, /[Mm]etro/)!;
    assert.equal(metro6.link!.href, TRANSPORT_URLS.tmbHours, `${locale}: 6 January is not in TMB's note`);
    assert.match(metro6.text, /(mitjanit|medianoche|midnight)/);
    if (ANNOUNCED_2026_27.rodalies === null) {
      for (const iso of CHRISTMAS_OPENS_DAYS) {
        const rod = item(iso, locale, /Rodalies/);
        if (rod) assert.match(rod.text, /(per confirmar|por confirmar|to be confirmed)/, `${locale} ${iso}`);
      }
      assert.ok(item("2026-12-26", locale, /Rodalies/), `${locale}: Rodalies on 26 Dec (holiday timetable, 2025)`);
    }
  }
});

test("links: internal ones stay in their language, external ones are official and https", () => {
  for (const locale of LOCALES) {
    for (const iso of CHRISTMAS_OPENS_DAYS) {
      const b = christmasOpensBlock(iso, locale)!;
      const links = [b.answer.source, ...b.items.map((i: { link: unknown }) => i.link).filter(Boolean), ...b.more] as { href: string; external?: boolean }[];
      assert.ok(b.more.length === 2, `${locale} ${iso}: transport guide + the season hub`);
      for (const l of links) {
        if (l.external) {
          const url = new URL(l.href);
          assert.equal(url.protocol, "https:", l.href);
          assert.ok(OFFICIAL.test(url.host), `${locale} ${iso}: ${l.href}`);
        } else {
          assert.ok(l.href.startsWith(`/${locale}/`) && l.href.endsWith("/"), `${locale} ${iso}: ${l.href}`);
        }
      }
    }
  }
});

test("the date page prints the shop answer right under the lead and the day block before the next-step box; the Transport pointer is gone", () => {
  const src = readFileSync(join(ROOT, "src/components/programmatic/holidays/DatePage.tsx"), "utf8");
  const lead = src.indexOf('<p className="ci-lead">{content.answer}</p>');
  const answer = src.indexOf("{opens ? <ChristmasOpensAnswer b={opens} /> : null}");
  const day = src.indexOf("{opens ? <ChristmasOpensDay b={opens} /> : null}");
  assert.ok(lead > 0 && answer > lead && answer < src.indexOf("{content.answerNote.map"));
  assert.ok(day > answer && day < src.indexOf("<NextStep step={step}"));
  for (const locale of LOCALES) {
    for (const iso of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"]) {
      const titles = dateContent(iso, locale).sections.map((s: { title: string }) => s.title);
      assert.ok(!titles.some((t: string) => /^(Transport|Transporte|Getting around)$/.test(t)), `${locale} ${iso}: ${titles.join(", ")}`);
    }
  }
});

test("date guard: the block's sources are re-read by 15, 23 and 30 December 2026", () => {
  assert.equal(christmasOpensRereadDue("2026-12-14", "2026-12-04"), null);
  assert.equal(christmasOpensRereadDue("2026-12-15", "2026-12-04"), "2026-12-15");
  assert.equal(christmasOpensRereadDue("2026-12-24", "2026-12-15"), "2026-12-23");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  assert.ok(CHRISTMAS_OPENS_CHECKED <= today, "CHRISTMAS_OPENS_CHECKED is in the future");
  const due = christmasOpensRereadDue(today);
  assert.equal(
    due,
    null,
    `On ${today} the "what opens" block of the Christmas date pages was last checked on ${CHRISTMAS_OPENS_CHECKED}, before the ${due} re-read. Re-read Rodalies news (rodalies.gencat.cat/ca/sobre-rodalies/actualitat/) and fill ANNOUNCED_2026_27.rodalies in christmas-transport.ts if its Christmas notice is out; the DOGC for the 2027 municipal shop list and the 2027 local holidays; the IMMB Boqueria page (BOQUERIA_HOLIDAY_OPENINGS_2026_27 in family-markets.ts); TMB's press room. Then move CHRISTMAS_OPENS_CHECKED in src/lib/programmatic/holidays/christmas-opens.ts and publish the holiday date pages.`,
  );
});
