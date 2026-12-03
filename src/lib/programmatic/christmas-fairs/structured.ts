/**
 * Event markup for the fairs a town page lists, in the same form as the
 * weekend family's (`townEventSchema`), checked against Google's Event
 * structured data documentation (read 3 Dec 2026, "Last updated 2026-09-08"):
 *
 *  - required: `name`, `startDate`, `location` (a `Place` with a `name` and a
 *    `PostalAddress`). The place is the venue the official calendar or the
 *    organiser's page writes ("Plaça Major"), inside the municipality's Place;
 *    the address is the municipality, province and country, never a street
 *    address the sources do not give;
 *  - recommended, only from our sources: `endDate`, `eventStatus`, `description`
 *    (the organiser's own summary, when read), `image` (a photograph of the
 *    fair itself), `organizer` (the organiser its own pages name, else the
 *    `organitzador_firal` the official fairs calendar registers, which the page
 *    prints), `url`. No `offers` or `performer`: no source gives them.
 *    `isAccessibleForFree` (3 Dec 2026, lot 35A) only when an official page
 *    says the fair is free (`details.free`: Santa Llúcia, "Activitat gratuïta"
 *    on the Agenda Cultural de Catalunya).
 *  - "Each event MUST have a unique URL (a leaf page)" and "We recommend
 *    focusing on adding markup to your event posting pages instead of pages
 *    that list schedules or multiple events": each fair is marked up once, on
 *    its town's page, never on the hub.
 *  - Dates only (no hour) unless the organiser's page gives the day's times.
 *
 * Left out: fairs whose dates are "to be confirmed", fairs whose organiser's
 * page still shows no 2026 edition (`unconfirmed`), and fairs that ended
 * before the render day (the 00:05 cron re-renders a town the night after its
 * fair ends: `eventEndRefreshPaths`). A council homepage that stands in for a
 * dead organiser website is not given as the event's URL.
 */

import { townEventSchema, townPlaceId } from "@/lib/seo/jsonld";
import { municipality } from "@/lib/programmatic/weekend/data";

import { townName } from "./copy";
import type { FairsLocale } from "./paths";
import type { Fair } from "./types";

const PROVINCE: Record<string, string> = { "08": "Barcelona", "17": "Girona", "25": "Lleida", "43": "Tarragona" };

/**
 * "2026-11-21" + "09:00" -> "2026-11-21T09:00:00+01:00". The season (November
 * to mid-January) is all winter time in Catalonia, so the offset is always
 * +01:00 (tests/christmas-fairs.test.ts checks every fair given times falls in it).
 */
export function winterDateTime(date: string, time: string): string {
  return `${date}T${time}:00+01:00`;
}

/** A place the calendar writes that names no venue ("Diferents espais"): the municipality stays the Place. */
const NO_VENUE = /^(diferents|diversos|varis) (espais|llocs)\.?$/i;

/** True when a fair is marked up on the render day `today` (ISO, Madrid). */
export function fairHasEvent(f: Fair, today: string): boolean {
  return (
    !f.toConfirm &&
    !f.unconfirmed &&
    /^\d{4}-\d{2}-\d{2}$/.test(f.start) &&
    /^\d{4}-\d{2}-\d{2}$/.test(f.end) &&
    f.end >= today &&
    Boolean(municipality(f.ine))
  );
}

/**
 * The organiser: the one its own pages name (`details.organizer`), else the
 * `organitzador_firal` the fairs calendar registers (printed on the page), with
 * the website the calendar gives for it. An organiser-page entry's `organiser`
 * is only the page's publisher (a listing such as the Guia BCN), so it is not
 * given as the organiser; nor is an agenda row's, whose `web` is the activity.
 */
function organizerOf(f: Fair): { name: string; url?: string | null } | null {
  if (f.details?.organizer) return f.details.organizer;
  if (f.source !== "fairs" || !f.organiser) return null;
  return { name: f.organiser, url: f.webReplaced ? null : f.web };
}

/**
 * `today`: the render day (Madrid); fairs that ended before it get no Event.
 * `image`: the crops of a photograph of the fair itself (place-photos.ts `fairEventImages`), when there is one.
 */
export function christmasFairEvents(fairs: readonly Fair[], path: string, locale: FairsLocale, opts: { today: string; image?: string[] }) {
  const { today, image } = opts;
  return fairs
    .filter((f) => fairHasEvent(f, today))
    .flatMap((f) => {
      const m = municipality(f.ine);
      if (!m) return [];
      // With the organiser's programme read (organisers.ts `details`): the day's opening and closing
      // times, its own one-line summary and the organiser's page.
      const d = f.details;
      const organizer = organizerOf(f);
      const venue = f.place && !NO_VENUE.test(f.place.trim()) ? f.place.trim() : null;
      return [
        townEventSchema({
          path,
          id: f.id.replace(/[^a-z0-9-]+/gi, "-"),
          name: f.name,
          startDate: d?.times ? winterDateTime(f.start, d.times.opens) : f.start,
          endDate: d?.times ? winterDateTime(f.end, d.times.closes) : f.end,
          ...(d?.snippet ? { description: d.snippet[locale] } : {}),
          ...(organizer ? { organizer } : {}),
          town: townName(m.name, locale),
          region: PROVINCE[m.province] ?? "Catalunya",
          venue,
          // With details read, the organiser's own page for this edition rather than the calendar's website.
          url: d?.organizer?.url ?? (d && f.checked ? f.checked.url : f.webReplaced ? null : f.web),
          // The same Place as the town's holiday and election pages (INE code).
          placeId: townPlaceId(f.ine),
          ...(image ? { image } : {}),
          ...(d?.free ? { isAccessibleForFree: true } : {}),
        }),
      ];
    });
}
