import assert from "node:assert/strict";
import { test } from "node:test";

import { DURATION_SCALE } from "@/lib/programmatic/employment/rules";
import { benefitDays } from "@/lib/programmatic/employment/unemployment";
import { PAYSLIP_BASE, payslipExample, sickExampleCopy } from "@/lib/programmatic/sick-leave/examples";

// PLA-10K 6.7 (1 Dec 2026, worker 25B): the unemployment duration table gains a
// "months worked" column and its intro quotes 18 months and 2 years; the sick-leave
// page gains the payslip of the month a baja starts.

test("paro: the months quoted in the duration intro come from the art. 269.1 scale", () => {
  assert.equal(benefitDays(540), 180, "18 months worked (540 days) -> 180 days of benefit");
  assert.equal(benefitDays(720), 240, "2 years (720 days) -> 240 days, 8 months");
  for (const [from] of DURATION_SCALE) assert.equal(from % 30, 0, "every step is a whole number of 30-day months");
});

test("baja: payslip example adds salary for days 1-15 and 12 days at 60 %", () => {
  const p = payslipExample();
  assert.equal(p.base, PAYSLIP_BASE);
  assert.equal(p.workedDays, 15);
  assert.equal(p.leaveDays, 15);
  assert.equal(p.daily, 60);
  assert.equal(p.salary, 900);
  assert.equal(p.benefit, 432, "12 days x 60 % x 60 €");
  assert.equal(p.total, 1332);
});

test("baja: payslip copy in ca, es and en carries the same figures", () => {
  const want = { es: ["900,00", "432,00", "1.332,00"], ca: ["900,00", "432,00", "1.332,00"], en: ["900.00", "432.00", "1,332.00"] } as const;
  for (const locale of ["ca", "es", "en"] as const) {
    const c = sickExampleCopy(locale);
    assert.ok(c.payslipTitle.length > 10);
    for (const fig of want[locale]) assert.ok(c.payslip.includes(fig), `${locale} payslip has ${fig}: ${c.payslip}`);
  }
});
