import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { addDays } from "@/lib/programmatic/holidays/format";
import { todayInMadrid } from "@/lib/programmatic/holidays/status";

import { channelMessage } from "./channel-data";
import { loadChannelLive } from "./channel-live";
import type { ChannelMessage } from "./channel-message";

/** Where the nightly agent (ops/canal/wa-daily.sh, system timer ci-wa-daily, 00:05) leaves the day's post. */
export const AGENT_DIR = process.env.WA_DAILY_DIR || "/srv/catalunyainfo/live/canal";

/** The agent's post for `date`, or null when the night run left none. `source` says whether the checker accepted the agent's text or kept the fallback. */
export async function agentPost(date: string, dir: string = AGENT_DIR): Promise<{ text: string; source: "agent" | "fallback"; at: string } | null> {
  try {
    const text = (await readFile(join(dir, `${date}.txt`), "utf8")).trim();
    if (!text) return null;
    const meta = (await readFile(join(dir, `${date}.meta`), "utf8").catch(() => "")).trim();
    const [source, at = ""] = meta.split(" ");
    return { text, source: source === "agent" ? "agent" : "fallback", at };
  } catch {
    return null;
  }
}

/** Everything the channel page shows, for the day it is opened (Europe/Madrid). */
export async function channelPosts(now: Date = new Date()): Promise<{
  today: ChannelMessage;
  tomorrow: ChannelMessage;
  liveNote: string;
  agent: Awaited<ReturnType<typeof agentPost>>;
}> {
  const date = todayInMadrid(now);
  const live = await loadChannelLive(now);
  const missing = [live.fuel ? null : "els preus del carburant", live.reservoirs ? null : "els embassaments"].filter(Boolean);
  const liveNote =
    missing.length === 0
      ? "Els preus i els embassaments d'avui s'han llegit en obrir la pàgina; el de demà no en porta."
      : `Ara no s'han pogut llegir ${missing.join(" ni ")}: el missatge d'avui no en parla. Torna a carregar la pàgina per tornar-ho a provar.`;
  return { today: channelMessage(date, live), tomorrow: channelMessage(addDays(date, 1)), liveNote, agent: await agentPost(date) };
}
