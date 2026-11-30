import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { agentPost } from "../src/lib/share/channel-page.ts";

/** 30 Nov 2026: the nightly agent's post (ops/canal/wa-daily.sh) is read from disk, never invented. */
test("agent post: read with its source; missing or empty file gives null", async () => {
  const dir = mkdtempSync(join(tmpdir(), "canal-"));
  assert.equal(await agentPost("2026-12-01", dir), null);
  writeFileSync(join(dir, "2026-12-01.txt"), "*Avui a Catalunya* · dimarts 1 de desembre\nLínia\n");
  writeFileSync(join(dir, "2026-12-01.meta"), "agent 2026-12-01T00:05:12+01:00\n");
  assert.deepEqual(await agentPost("2026-12-01", dir), { text: "*Avui a Catalunya* · dimarts 1 de desembre\nLínia", source: "agent", at: "2026-12-01T00:05:12+01:00" });
  writeFileSync(join(dir, "2026-12-02.txt"), "x");
  assert.equal((await agentPost("2026-12-02", dir))?.source, "fallback");
  writeFileSync(join(dir, "2026-12-03.txt"), "  \n");
  assert.equal(await agentPost("2026-12-03", dir), null);
});
