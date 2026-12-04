"use client";

import { useEffect, useState } from "react";

import { madridNow, type Clock } from "@/lib/live/town-day";

/**
 * Catalonia's date and time for an "open today?" island. The first render
 * uses the server's (`initial`), so the HTML a crawler or a no-JS reader gets
 * is the server's answer and hydration matches; after mount the browser reads
 * its own clock in Europe/Madrid, then once a minute. `live` says which one
 * the answer used (the page prints it under the answer).
 *
 * Shared by the recycling-centre town pages and hub (RcLive, RcHubLive) and
 * the ITV station pages and hub (ItvLive).
 */
export function useMadridClock(initial: { date: string; time: Clock }): {
  now: { date: string; time: Clock };
  live: boolean;
} {
  const [state, setState] = useState({ now: initial, live: false });
  useEffect(() => {
    const tick = () => setState({ now: madridNow(new Date()), live: true });
    // One state update after mount, then once a minute: the first render stays the server's.
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return state;
}
