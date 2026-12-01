import { Fragment } from "react";

import { ICS_TOP_PLACEMENT } from "@/lib/analytics/events";
import type { EmbedPlace } from "@/lib/programmatic/embed-2027/places";
import { subscribeBlock, subscribeLine, type FeedLocale } from "@/lib/programmatic/ics/feeds";

/**
 * "Add to your calendar" on a town or city page: the place's .ics feed as a
 * webcal:// subscription, as Google Calendar's add-by-URL link, and as a plain
 * download (lib/programmatic/ics/feeds.ts holds the words and URLs). Plain
 * links, no script. rel="nofollow": the feeds are for calendar apps, not for
 * crawlers (they are noindex too).
 */
export function CalendarSubscribe({ locale, place }: { locale: FeedLocale; place: EmbedPlace }) {
  const b = subscribeBlock(locale, place);
  const id = "afegeix-calendari"; // = SUBSCRIBE_ANCHOR (feeds.ts); tests pin both
  return (
    <aside className="ci-subscribe" aria-labelledby={id}>
      <p className="ci-subscribe-title" id={id}>
        {b.title}
      </p>
      <p className="ci-subscribe-text">{b.lead}</p>
      <ul className="ci-subscribe-links">
        {b.links.map((l) => (
          <li key={l.href}>
            <a href={l.href} rel="nofollow" {...(l.type ? { type: l.type } : {})}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="ci-subscribe-url">
        {b.urlLabel} <code>{b.url}</code>
      </p>
    </aside>
  );
}

/**
 * Plan 9.4 (1 Dec 2026): the town's feed as one line on the first screen (above the year's table, far from the ad
 * slots; three links, so the browser's ad placement treats it as clickable and never puts a unit next to it).
 * Plain server HTML of fixed height, no script: no layout shift. Clicks send `ics_subscribe_click` with
 * `link_context` "ics_top" (lib/analytics/clicks.ts) so the line is measured apart from the block.
 */
export function CalendarSubscribeLine({ locale, place }: { locale: FeedLocale; place: EmbedPlace }) {
  const l = subscribeLine(locale, place);
  return (
    <p className="ci-subscribe-line" data-ci-placement={ICS_TOP_PLACEMENT}>
      {l.lead}{" "}
      {l.links.map((link) => (
        <Fragment key={link.href}>
          <a href={link.href} rel="nofollow">
            {link.label}
          </a>
          {" · "}
        </Fragment>
      ))}
      <a href={l.more.href}>{l.more.label}</a>
    </p>
  );
}
