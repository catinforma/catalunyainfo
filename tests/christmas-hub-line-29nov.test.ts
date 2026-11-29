import assert from "node:assert/strict";
import { test } from "node:test";

import { CHRISTMAS, FAMILY, hubLine } from "../src/lib/content/batch02/christmas.ts";
import { LOCALES } from "../src/lib/i18n/config.ts";

/** 29 Nov 2026 (audit 28 Nov): the Christmas markets guide sends the list query to the fairs hub, right under the lead. */
test("Christmas guide: the hub line, in the audit's words, is the block after the lead", () => {
  const want = {
    ca: "[Totes les fires de Nadal 2026 per municipi](/ca/fires-de-nadal/)",
    es: "[Todas las ferias de Navidad 2026 por municipio](/es/mercados-navidad/)",
    en: "[All 2026 Christmas fairs by town](/en/christmas-markets/)",
  } as const;
  for (const locale of LOCALES) {
    const line = hubLine(locale);
    assert.ok(line.includes(want[locale]), locale);
    assert.ok(line.includes(String(FAMILY.fairs)), `${locale}: the hub's count`);
    const blocks = CHRISTMAS.editions[locale].blocks as unknown as { type: string; text?: string; lead?: boolean }[];
    const leadAt = blocks.findIndex((b) => b.type === "lead" || b.lead === true);
    assert.ok(leadAt >= 0 && leadAt < 3, `${locale}: lead near the top`);
    assert.equal(blocks[leadAt + 1]?.text, line, `${locale}: the hub line follows the lead`);
  }
});
