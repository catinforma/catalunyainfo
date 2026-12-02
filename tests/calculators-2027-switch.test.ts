import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { CALC_2027, PENDING, year2027NoticeOn, type PendingId } from "../src/lib/programmatic/calculators/year-2027.ts";
import { CALC_LOCALES, CALCULATOR_IDS, type CalculatorId } from "../src/lib/programmatic/calculators/paths.ts";
import { RULES_2027_FROM, madridToday, rulesYearOn } from "../src/lib/programmatic/calculators/rules-year.ts";
import { calculateExtraPay, DEFAULT_INPUT as EXTRA_DEFAULT, workerRate } from "../src/lib/programmatic/extra-pay/engine.ts";
import { EXTRA_PAY_RULES_UNTIL } from "../src/lib/programmatic/extra-pay/rules.ts";
import { GENERALITAT_UNTIL } from "../src/lib/programmatic/extra-pay/when.ts";
import { calculateNetSalary, DEFAULT_INPUT } from "../src/lib/programmatic/net-salary/engine.ts";
import { SALARY_RULES_UNTIL, SOCIAL_SECURITY } from "../src/lib/programmatic/net-salary/rules-2026.ts";
import { salaryRulesOn, SMI_DEDUCTION_2027 } from "../src/lib/programmatic/net-salary/rules-2027.ts";
import { calculateSelfEmployed, DEFAULT_INPUT as SE_DEFAULT } from "../src/lib/programmatic/self-employed/engine.ts";
import { RULES_UNTIL as SE_UNTIL } from "../src/lib/programmatic/self-employed/rules-2026.ts";
import { selfEmployedRulesOn } from "../src/lib/programmatic/self-employed/rules-2027.ts";
import { checkSubsidy, DEFAULT_INPUT as SUBSIDY_DEFAULT } from "../src/lib/programmatic/unemployment-subsidy/engine.ts";
import { SUBSIDY_RULES_UNTIL, incomeLimitOn } from "../src/lib/programmatic/unemployment-subsidy/rules.ts";
import { RULES_UNTIL as WIDOW_UNTIL, burdenThresholdOn } from "../src/lib/programmatic/widow-pension/rules.ts";
import { RULES_UNTIL as NC_UNTIL } from "../src/lib/programmatic/non-contributory-pension/rules.ts";
import { RULES_UNTIL as SICK_UNTIL } from "../src/lib/programmatic/sick-leave/rules.ts";
import { RULES_UNTIL as BONO_UNTIL } from "../src/lib/programmatic/bono-social/rules.ts";
import { IPREM_RECHECK_FROM } from "../src/lib/programmatic/iprem/rules.ts";
import { RULES_VALID_UNTIL as EMPLOYMENT_VALID_UNTIL } from "../src/lib/programmatic/employment/rules.ts";

/**
 * 1 January 2027 with no deploy (worker 27A, 2 Dec 2026). Fake clock: every
 * check runs on a fixed day, never on today's. On 31 Dec 2026 the calculators
 * apply 2026's rules and show no warning; on 1 Jan 2027 the ones with official
 * 2027 figures apply them (rules-year.ts and each module's rules) and every
 * yearly tool says, for each figure still unpublished, that it uses 2026's,
 * with the source and the day it was checked. The module guards that used to
 * fail on 1 Jan now fail on their figures' recheck day.
 */

const ROOT = join(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const EVE = "2026-12-31";
const NEW_YEAR = RULES_2027_FROM;

test("the rules year switches at 00:00 Madrid time on 1 January 2027", () => {
  assert.equal(NEW_YEAR, "2027-01-01");
  assert.equal(rulesYearOn(EVE), 2026);
  assert.equal(rulesYearOn(NEW_YEAR), 2027);
  // Madrid is UTC+1 in winter: 23:00 UTC on 31 Dec is already 1 Jan there.
  assert.equal(madridToday(new Date("2026-12-31T22:59:59Z")), EVE);
  assert.equal(madridToday(new Date("2026-12-31T23:00:00Z")), NEW_YEAR);
});

test("net salary: 2026 rules on 31 Dec, the 2027 MEI and the RIRPF art. 85.3 cut from 1 Jan", () => {
  const eve = salaryRulesOn(EVE);
  const ny = salaryRulesOn(NEW_YEAR);
  assert.equal(eve.year, 2026);
  assert.equal(ny.year, 2027);
  assert.equal(eve.ss.rates.intergenerationalEquity, 0.15);
  assert.equal(ny.ss.rates.intergenerationalEquity, 0.17);
  // What has no 2027 figure yet stays 2026's (the notice says so).
  assert.equal(ny.ss.maxBaseMonthly, SOCIAL_SECURITY.maxBaseMonthly);
  assert.equal(ny.ss.minBaseMonthly, SOCIAL_SECURITY.minBaseMonthly);
  assert.deepEqual(ny.ss.solidarity, SOCIAL_SECURITY.solidarity);
  assert.equal(ny.ss.rates.commonContingencies, SOCIAL_SECURITY.rates.commonContingencies);
  assert.equal(ny.irpf, eve.irpf);

  // The 2027 SMI earner (18,004 € gross, the page's default situation): withheld in 2026's rules, nothing in 2027's.
  const smi = { ...DEFAULT_INPUT, gross: SMI_DEDUCTION_2027.fullUpTo };
  const a = calculateNetSalary(smi, eve);
  const b = calculateNetSalary(smi, ny);
  assert.ok(a.irpf.annual > 0);
  assert.equal(a.irpf.smiReduction, 0);
  assert.equal(b.irpf.annual, 0);
  assert.equal(b.smiDeduction.applies, false, "no 'the Renta gives it back' note once payroll applies it");
  assert.equal(b.rulesYear, 2027);
  const mei = (r: typeof a) => r.ss.lines.find((l) => l.key === "intergenerationalEquity")!;
  assert.equal(mei(b).rate, 0.17);
  assert.ok(mei(b).annual > mei(a).annual);

  // Inside the taper: 1,033.58 − 0.2 × (20,000 − 18,004) = 634.38 € off the cuota, before the 43 % limit.
  const mid = calculateNetSalary({ ...DEFAULT_INPUT, gross: 20000 }, ny);
  assert.equal(mid.irpf.smiReduction, 634.38);
  // From 23,171.89 € nothing.
  assert.equal(calculateNetSalary({ ...DEFAULT_INPUT, gross: 30000 }, ny).irpf.smiReduction, 0);
});

test("RIRPF art. 85.3 and 85.4 in force from 1 Jan 2027, as read in the BOE consolidated text on 2 Dec 2026", () => {
  const text = read("tests/fixtures/boe-rirpf-art85-2027-20261202.txt");
  assert.match(text, /en vigor a partir del 01\/01\/2027/);
  assert.match(text, /inferior a 23\.171,89 euros anuales, la cuota de retención, calculada de acuerdo con lo previsto en los apartados anteriores/);
  assert.match(text, /iguales o inferiores a 18\.004 euros anuales: 1\.033,58 euros anuales/);
  assert.match(text, /multiplicar por 0,2 la diferencia/);
  // The 43 % limit is now apartado 4 and caps the cuota "calculated as in the previous apartados": the cut comes first.
  assert.match(text, /^4\. Cuando el contribuyente .* la cuota de retención, calculada de acuerdo con lo previsto en los apartados anteriores, tendrá como límite máximo .* 43 por ciento/m);
  const d = SMI_DEDUCTION_2027;
  assert.deepEqual([d.full, d.fullUpTo, d.endBelow, d.slope], [1033.58, 18004, 23171.89, 0.2]);
});

test("extra pay: the Christmas 2026 pay on 31 Dec, the Christmas 2027 pay with the 2027 MEI from 1 Jan", () => {
  const a = calculateExtraPay(EXTRA_DEFAULT, salaryRulesOn(EVE));
  const b = calculateExtraPay(EXTRA_DEFAULT, salaryRulesOn(NEW_YEAR));
  assert.equal(a.period.from, "2026-01-01");
  assert.equal(b.period.from, "2027-01-01");
  assert.equal(b.period.to, "2027-12-31");
  assert.equal(workerRate("open-ended", salaryRulesOn(EVE)), 6.5);
  assert.equal(workerRate("open-ended", salaryRulesOn(NEW_YEAR)), 6.52);
  assert.equal(b.ss.workerRate, 6.52);
});

test("self-employed: 31.50 % and the 2026 SMI on 31 Dec; the 1-point MEI (31.60 %) and the 2027 SMI from 1 Jan", () => {
  assert.equal(selfEmployedRulesOn(EVE).totalRate, 31.5);
  assert.equal(selfEmployedRulesOn(NEW_YEAR).totalRate, 31.6);
  assert.equal(selfEmployedRulesOn(EVE).smiAnnual, 17094);
  assert.equal(selfEmployedRulesOn(NEW_YEAR).smiAnnual, 18004);
  // 17,500 € computable: above the 2026 SMI, below the 2027 one: the flat-rate extension turns eligible.
  const input = { ...SE_DEFAULT, income: 17500 / 0.93, expenses: 0, flatRate: "second" as const };
  assert.equal(calculateSelfEmployed(input, selfEmployedRulesOn(EVE)).flat.eligible, false);
  assert.equal(calculateSelfEmployed(input, selfEmployedRulesOn(NEW_YEAR)).flat.eligible, true);
  const full = calculateSelfEmployed({ ...SE_DEFAULT, flatRate: "none" }, selfEmployedRulesOn(NEW_YEAR));
  assert.equal(full.full.lines.find((l) => l.key === "intergenerationalEquity")!.rate, 1);
  // The bands are still 2026's: the same band and base either day.
  const eve = calculateSelfEmployed({ ...SE_DEFAULT, flatRate: "none" }, selfEmployedRulesOn(EVE));
  assert.equal(full.base, eve.base);
  assert.equal(full.band, eve.band);
});

test("subsidy: 915.75 € on 31 Dec, 964.50 € (75 % of the 2027 SMI) from 1 Jan", () => {
  assert.equal(incomeLimitOn(EVE), 915.75);
  assert.equal(incomeLimitOn(NEW_YEAR), 964.5);
  const input = { ...SUBSIDY_DEFAULT, ownIncome: 950, familyMembers: 0, householdIncome: 0 };
  assert.equal(checkSubsidy(input, incomeLimitOn(EVE)).ownIncomeOk, false);
  assert.equal(checkSubsidy(input, incomeLimitOn(NEW_YEAR)).ownIncomeOk, true);
  assert.equal(checkSubsidy(input, incomeLimitOn(NEW_YEAR)).incomeLimit, 964.5);
});

test("widow's pension: family-burdens threshold 10,989 € on 31 Dec, 11,574 € from 1 Jan", () => {
  assert.equal(burdenThresholdOn(EVE), 10989);
  assert.equal(burdenThresholdOn(NEW_YEAR), 11574);
});

const PENDING_WORDS = {
  es: /aún no se (ha|han) publicado|ningún real decreto-ley/,
  ca: /encara no s'(ha|han) publicat|cap reial decret llei/,
  en: /not published yet|no royal decree-law/,
};
const CHECKED = { es: /comprobado el 2 de diciembre de 2026/, ca: /comprovat el 2 de desembre de 2026/, en: /checked on 2 December 2026/ };

test("the notice: nothing on 31 Dec beyond 'already official'; from 1 Jan every yearly tool names each 2026 figure it still uses, its source and the day checked", () => {
  for (const id of CALCULATOR_IDS) {
    const c = CALC_2027[id];
    if (c.kind !== "yearly") continue;
    for (const l of CALC_LOCALES) {
      const eve = year2027NoticeOn(id, l, EVE);
      assert.notEqual(eve?.tone, "warning", `${id} ${l} on 31 Dec`);
      const n = year2027NoticeOn(id, l, NEW_YEAR);
      assert.ok(n && n.tone === "warning", `${id} ${l} on 1 Jan`);
      assert.match(n.title, /2026/);
      assert.equal(n.pending.length, c.pending.length);
      for (const p of n.pending) {
        assert.match(p.text, PENDING_WORDS[l], `${id} ${l}: ${p.text}`);
        assert.match(p.text, CHECKED[l], `${id} ${l}: ${p.text}`);
        assert.match(p.links[0]!.url, /^https:\/\//);
      }
      if (c.applies) {
        assert.match(n.intro, { es: /Desde el 1 de enero de 2027 esta calculadora aplica/, ca: /Des de l'1 de gener de 2027 aquesta calculadora aplica/, en: /From 1 January 2027 this calculator applies/ }[l]);
        assert.match(n.title, /2027/);
      }
    }
  }
  // The tools whose engines switch say what they apply.
  const switching: CalculatorId[] = ["net-salary", "extra-pay", "self-employed", "unemployment-subsidy", "widow-pension"];
  for (const id of switching) assert.ok(CALC_2027[id].applies, id);
  assert.match(year2027NoticeOn("unemployment-subsidy", "es", NEW_YEAR)!.intro, /964,50 €/);
  assert.match(year2027NoticeOn("widow-pension", "es", NEW_YEAR)!.intro, /11\.574 €/);
  assert.match(year2027NoticeOn("self-employed", "es", NEW_YEAR)!.intro, /31,60 %/);
  assert.match(year2027NoticeOn("net-salary", "en", NEW_YEAR)!.intro, /€1,033\.58/);
});

test("every yearly pending figure says what is used meanwhile, and its check day is not in the future", () => {
  const today = new Date().toISOString().slice(0, 10);
  const yearly = new Set<PendingId>(CALCULATOR_IDS.flatMap((id) => (CALC_2027[id].kind === "yearly" ? CALC_2027[id].pending : [])));
  for (const k of yearly) {
    const p = PENDING[k];
    assert.ok(p.meanwhile && p.read, k);
    assert.ok(p.read <= today, k);
    for (const l of CALC_LOCALES) assert.ok(p.meanwhile[l].length > 40, `${k} ${l}`);
  }
});

test("the calculators read the browser's Madrid day, and their pages hand them the render day", () => {
  const calcs = [
    ["src/components/programmatic/net-salary/NetSalaryCalculator.tsx", "src/components/programmatic/net-salary/NetSalaryPage.tsx", "NetSalaryCalculator"],
    ["src/components/programmatic/extra-pay/ExtraPayCalculator.tsx", "src/components/programmatic/extra-pay/ExtraPayPage.tsx", "ExtraPayCalculator"],
    ["src/components/programmatic/self-employed/SelfEmployedCalculator.tsx", "src/components/programmatic/self-employed/SelfEmployedPage.tsx", "SelfEmployedCalculator"],
    ["src/components/programmatic/unemployment-subsidy/SubsidyCalculator.tsx", "src/components/programmatic/unemployment-subsidy/SubsidyPage.tsx", "SubsidyCalculator"],
    ["src/components/programmatic/widow-pension/WidowPensionCalculator.tsx", "src/components/programmatic/widow-pension/WidowPensionPage.tsx", "WidowPensionCalculator"],
    ["src/components/programmatic/employment/DismissalCalculator.tsx", "src/components/programmatic/employment/DismissalPage.tsx", "DismissalCalculator"],
  ] as const;
  for (const [calc, page, name] of calcs) {
    assert.match(read(calc), /useMadridDay\(serverToday\)/, calc);
    assert.match(read(page), new RegExp(`<${name} [^>]*serverToday=\\{madridDay\\(new Date\\(\\)\\)\\}`), page);
  }
  assert.match(read("src/components/programmatic/calculators/DateSwitch.tsx"), /useMadridDay\(serverToday\)/);
});

test("no calculator guard fails on 1 Jan 2027 any more: each fails on its pending figures' recheck day", () => {
  const recheck = (...ids: PendingId[]) => ids.map((k) => PENDING[k].recheckBy).sort()[0]!;
  assert.equal(SALARY_RULES_UNTIL, recheck("aeat2027", "cotizacion2027"));
  assert.equal(EXTRA_PAY_RULES_UNTIL, SALARY_RULES_UNTIL);
  assert.equal(SE_UNTIL, PENDING.reta2027.recheckBy);
  assert.equal(SUBSIDY_RULES_UNTIL, recheck("iprem2027", "pensions2027"));
  assert.equal(WIDOW_UNTIL, PENDING.pensions2027.recheckBy);
  assert.equal(NC_UNTIL, recheck("pensions2027", "iprem2027"));
  assert.equal(SICK_UNTIL, PENDING.cotizacion2027.recheckBy);
  assert.equal(BONO_UNTIL, PENDING.bono2027.recheckBy);
  assert.equal(IPREM_RECHECK_FROM, PENDING.iprem2027.recheckBy);
  // RULES_VALID_UNTIL is the last valid day (its test uses <=).
  assert.ok(EMPLOYMENT_VALID_UNTIL < PENDING.iprem2027.recheckBy && EMPLOYMENT_VALID_UNTIL >= NEW_YEAR);
  assert.ok(GENERALITAT_UNTIL > NEW_YEAR);
  for (const d of [SALARY_RULES_UNTIL, SE_UNTIL, SUBSIDY_RULES_UNTIL, WIDOW_UNTIL, NC_UNTIL, SICK_UNTIL, BONO_UNTIL, IPREM_RECHECK_FROM]) assert.ok(d > NEW_YEAR, d);
});

test("publish group calculadoras-2027 regenerates every calculator in ca/es/en (the 1 Jan runbook)", () => {
  const route = read("src/app/api/admin/publish/route.ts");
  assert.match(route, /wants\("calculadoras-2027"\)\) codePaths\.push\(\.\.\.CALCULATOR_IDS\.flatMap\(\(id\) => Object\.values\(calcEditions\(id\)\)\)\)/);
  assert.match(read("docs/CALCULATORS_2027.md"), /## 1 Jan 2027 runbook[\s\S]*publish\.sh calculadoras-2027/);
});
