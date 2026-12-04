import assert from "node:assert/strict";
import { test } from "node:test";

import { localThrough } from "../src/lib/programmatic/holidays/data.ts";
import { COUNCIL_CHECKS } from "../src/lib/programmatic/recycling-centres/council.ts";
import {
  acceptsLine,
  comingAnswer,
  holidayRuleText,
  townLead,
  weekSummary,
} from "../src/lib/programmatic/recycling-centres/copy.ts";
import {
  SNAPSHOT,
  dayIn,
  readable,
  rcTownBySlug,
  townDays,
  townToday,
} from "../src/lib/programmatic/recycling-centres/data.ts";
import {
  centresOn,
  comingDays,
  dayFrom,
  madridNow,
} from "../src/lib/programmatic/recycling-centres/today.ts";
import type { PilotTown } from "../src/lib/programmatic/recycling-centres/types.ts";

/**
 * "Open today?" of the recycling-centre pages with fixed dates (worker 42E,
 * 4 Dec 2026): a weekday, a Sunday, the December and January holidays, the
 * council's Christmas hours, and the browser's code (today.ts) agreeing with
 * the server's (data.ts) for every pilot town.
 */

const town = (slug: string): PilotTown => rcTownBySlug(slug)!;

function answer(slug: string, iso: string, time = "10:00") {
  const t = town(slug);
  const day = dayIn(slug, iso, "ca");
  return {
    day,
    today: townToday(t, iso, time, day),
    lead: townLead(t, townToday(t, iso, time, day), day, iso, "ca"),
  };
}

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

test(`date guard: the council pages of council.ts are re-read by their day`, () => {
  const today = madridNow().date;
  for (const c of COUNCIL_CHECKS) {
    assert.ok(
      today <= c.reReadBy,
      `${c.town} (${c.url}) was read on ${c.readOn}: re-read it (curl + grep the quote), update quote/readOn/onDates/reReadBy in council.ts, log it in docs/SEO_EXPERIMENTS.md and publish the \`deixalleries\` group.`,
    );
    for (const d of Object.keys(c.onDates ?? {}))
      assert.ok(d >= c.readOn, `${c.town}: ${d} before the read day`);
  }
});

test("a weekday: Friday 4 Dec 2026, Salt at 10:00 is open until 13 h, at 13:41 reopens at 16 h", () => {
  const a = answer("salt", "2026-12-04");
  assert.equal(a.day.kind, "ordinary");
  assert.deepEqual(a.today[0]!.now, { state: "open", until: "13:00" });
  assert.equal(
    a.lead,
    "Avui, divendres 4 de desembre, la deixalleria de Salt obre de 9 a 13 h i de 16 a 19 h.",
  );
  assert.deepEqual(answer("salt", "2026-12-04", "13:41").today[0]!.now, {
    state: "between",
    reopens: "16:00",
  });
});

test("a Sunday: 6 Dec 2026 (the Constitution falls on a Sunday and Catalonia does not move it) — Blanes closed, Girona 10-14", () => {
  assert.equal(answer("blanes", "2026-12-06").day.kind, "ordinary");
  assert.deepEqual(answer("blanes", "2026-12-06").today[0]!.answer, {
    kind: "weekday",
    intervals: [],
  });
  assert.match(answer("blanes", "2026-12-06").lead, /és tancada\.$/);
  assert.deepEqual(answer("girona", "2026-12-06").today[0]!.answer, {
    kind: "weekday",
    intervals: [["10:00", "14:00"]],
  });
});

test("Monday 7 Dec 2026 is a working day in Girona and Manresa (not their local holiday)", () => {
  assert.equal(answer("girona", "2026-12-07").day.kind, "ordinary");
  assert.equal(answer("manresa", "2026-12-07").day.kind, "ordinary");
});

test("8 Dec: Girona closed (council page), Manresa 10-14 (its holiday hours), Salt not stated (never guessed)", () => {
  assert.match(
    answer("girona", "2026-12-08").lead,
    /és tancada: és festiu \(la Immaculada\) i, segons l'ajuntament, els festius tanca\./,
  );
  assert.deepEqual(answer("manresa", "2026-12-08").today[0]!.answer, {
    kind: "holiday-rule",
    intervals: [["10:00", "14:00"]],
  });
  const salt = answer("salt", "2026-12-08");
  assert.equal(salt.today[0]!.answer.kind, "holiday-unknown");
  assert.equal(salt.today[0]!.now, null);
  assert.doesNotMatch(salt.lead, /obre de/);
  assert.equal(
    comingAnswer(salt.today[0]!.answer, "ca"),
    "no consta si obre: consulta l'horari oficial",
  );
});

test("Christmas: Girona 9-18 on 24 and 31 Dec (council), closed 25 and Saturday 26 Dec; Manresa closed 25, 26 Dec and 1 Jan, open 6 Jan 10-14", () => {
  assert.deepEqual(answer("girona", "2026-12-24").today[0]!.answer, {
    kind: "dated",
    intervals: [["09:00", "18:00"]],
  });
  assert.match(
    answer("girona", "2026-12-24").lead,
    /obre de 9 a 18 h \(horari especial d'aquest dia, segons l'ajuntament\)/,
  );
  assert.deepEqual(answer("girona", "2026-12-31", "18:30").today[0]!.now, {
    state: "after",
  });
  for (const d of ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"])
    assert.deepEqual(
      answer("girona", d).today[0]!.answer,
      { kind: "holiday-rule", intervals: [] },
      d,
    );
  for (const d of ["2026-12-25", "2026-12-26", "2027-01-01"])
    assert.equal(answer("manresa", d).today[0]!.answer.kind, "exception", d);
  assert.deepEqual(answer("manresa", "2027-01-06").today[0]!.answer, {
    kind: "holiday-rule",
    intervals: [["10:00", "14:00"]],
  });
  // The register alone (no council page) still says "festius intersetmanals": Saturday 26 Dec is not stated there.
  const raw = town("girona").centres[0]!;
  assert.equal(
    raw.hours!.holidays!.kind === "closed" && raw.hours!.holidays!.midweekOnly,
    true,
  );
  assert.equal(raw.council, undefined);
  assert.equal(readable(town("girona"))[0]!.council!.readOn, "2026-12-04");
});

test("the browser's code gives the server's answer for every pilot town, December 2026 to mid-January 2027", () => {
  for (const t of SNAPSHOT.pilot) {
    const days = townDays(t.slug, "ca");
    for (let iso = "2026-12-01"; iso <= "2027-01-15"; iso = addDays(iso, 1)) {
      const server = dayIn(t.slug, iso, "ca");
      const client = dayFrom(days, iso, localThrough());
      assert.deepEqual(client, server, `${t.slug} ${iso}`);
      assert.deepEqual(
        centresOn(readable(t), iso, "11:00", client),
        townToday(t, iso, "11:00", server),
        `${t.slug} ${iso}`,
      );
    }
  }
});

test("coming days: Girona from 4 Dec lists 8, 24, 25 and 26 Dec with their answers; nothing past the window", () => {
  const g = town("girona");
  const coming = comingDays(
    readable(g),
    townDays("girona", "ca"),
    "2026-12-04",
    localThrough(),
  );
  assert.deepEqual(
    coming.map((c) => c.iso),
    ["2026-12-08", "2026-12-24", "2026-12-25", "2026-12-26"],
  );
  assert.equal(comingAnswer(coming[0]!.centres[0]!.answer, "ca"), "tancada");
  assert.equal(
    comingAnswer(coming[1]!.centres[0]!.answer, "ca"),
    "oberta de 9 a 18 h",
  );
  assert.equal(coming[1]!.name, null);
  assert.ok(
    comingDays(
      readable(g),
      townDays("girona", "ca"),
      "2026-12-04",
      localThrough(),
      3,
    ).length === 0,
  );
});

test("first screen without JavaScript: the week in one line, the holiday rule, the common waste", () => {
  const g = readable(town("girona"))[0]!;
  assert.equal(
    weekSummary(g.hours!, "ca"),
    "De dilluns a dissabte de 9 a 20 h; diumenge de 10 a 14 h.",
  );
  assert.equal(
    weekSummary(g.hours!, "en"),
    "Monday to Saturday 9:00 to 20:00; Sunday 10:00 to 14:00.",
  );
  assert.equal(
    weekSummary(readable(town("blanes"))[0]!.hours!, "es"),
    "De lunes a viernes de 10 a 13:30 h y de 16 a 19 h; sábado de 10 a 13:30 h; domingo, cerrado.",
  );
  assert.equal(
    holidayRuleText(g.hours!, "ca"),
    "Els festius tanca. Horari especial: 24 de desembre i 31 de desembre: de 9 a 18 h.",
  );
  const items = [...g.special, ...g.general];
  assert.match(
    acceptsLine(items, "ca")!,
    /^Mobles i trastos \(voluminosos\), runa d'obres petites, electrodomèstics, .* i 11 tipus més\.$/,
  );
  assert.match(acceptsLine(items, "es")!, /^Muebles y trastos/);
  // A seasonal week has no one-line summary (the table below has it).
  const seasonal = SNAPSHOT.pilot
    .flatMap((t) => readable(t))
    .find((c) => c.hours!.periods.length > 1)!;
  assert.equal(weekSummary(seasonal.hours!, "ca"), null);
});

test("council phones (owner, 4 Dec 2026): Girona 972 244 400 and Blanes 972 338 092 replace the register's, in the page data and the RecyclingCenter node, whatever the snapshot says", async () => {
  const { recyclingCenterSchema } = await import("../src/lib/programmatic/recycling-centres/structured.ts");
  const { methodLines } = await import("../src/lib/programmatic/recycling-centres/copy.ts");
  const want: Record<string, { id: string; phone: string }> = {
    girona: { id: "14152", phone: "972244400" },
    blanes: { id: "14242", phone: "972338092" },
  };
  for (const [slug, w] of Object.entries(want)) {
    const t = town(slug);
    const raw = t.centres.find((c) => c.id === w.id)!;
    assert.notEqual(raw.phone, w.phone, `${slug}: the snapshot keeps the register's number (the override must not be written into it)`);
    const c = readable(t).find((x) => x.id === w.id)!;
    assert.equal(c.phone, w.phone, slug);
    assert.equal(c.council!.phone, true, slug);
    assert.equal(recyclingCenterSchema(t, c, "ca").telephone, `+34 ${w.phone}`, slug);
    const k = COUNCIL_CHECKS.find((x) => x.id === w.id)!;
    // The quote holds the number as the page writes it (with or without spaces).
    assert.ok(k.phoneQuote!.replace(/\s/g, "").includes(w.phone), `${slug}: quote`);
  }
  // A council phone that equals the register's changes nothing; only Girona and Blanes have one, and the method line names them.
  const withPhone = COUNCIL_CHECKS.filter((k) => k.phone).map((k) => k.town).sort();
  assert.deepEqual(withPhone, ["blanes", "girona"]);
  for (const locale of ["ca", "es", "en"] as const)
    assert.match(methodLines(locale, SNAPSHOT.readOn, SNAPSHOT.source.updatedOn)[0]!, /Girona, Blanes/, locale);
  // Manresa's page (hours only) keeps the register's phone and is still cited.
  const m = readable(town("manresa"))[0]!;
  assert.equal(m.phone, town("manresa").centres[0]!.phone);
  assert.deepEqual([m.council!.hours, m.council!.phone], [true, false]);
});
