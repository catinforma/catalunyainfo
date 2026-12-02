import {
  ICS_TOP_PLACEMENT,
  NEXT_STEP_PLACEMENT,
  PLACE_CONTACT_PLACEMENT,
  RELATED_LINK_CONTEXTS,
  RETURN_FAMILIES,
  RETURN_POSITIONS,
  RETURN_STEP_PLACEMENT,
  RETURN_TARGETS,
  SCHOOL_JUMP_PLACEMENT,
  SCHOOL_JUMP_REGIONS,
  SCHOOL_ROW_PREFIX,
  safePath,
  type AnalyticsEvent,
  type ChannelLinkContext,
  type OfficialLinkContext,
} from "./events";

/**
 * Which link clicks become an analytics event (AnalyticsClicks.tsx listens,
 * this decides). Pure, so it is tested without a DOM.
 *
 * Four kinds of link are measured, from the href (and the box it sits in),
 * so server-rendered links need no client component of their own:
 *  - our WhatsApp channel             -> whatsapp_channel_click
 *  - a town or city .ics feed         -> ics_subscribe_click
 *  - an official or primary source    -> outbound_official_source_click
 *  - one of our pages, from the "next useful step" box
 *    (`data-ci-placement="next_step"`), a town's list of its other pages
 *    (`"town_hub"`), the strike pages' "useful now" list
 *    (`"useful_now"`) or any other box of RELATED_LINK_CONTEXTS (the
 *    election line, the calculators' related block, the calculator line
 *    on guides, the homepage calculators line) -> related_content_click
 *
 * Every other click is left to GA4's enhanced measurement (`click` for any
 * outbound link), so nothing is counted twice under our names; other
 * internal links are not measured at all.
 */

export interface LinkClick {
  /** The anchor's resolved href (`a.href`, always absolute). */
  href: string;
  /** `location.hostname` of the page. */
  siteHost: string;
  locale: string;
  /** Our WhatsApp channel URL (lib/share/channel.ts). */
  channelUrl: string;
  /** The link sits in a page's source list (`.ci-sources`). */
  inSources: boolean;
  /** The link sits inside a calculator (`.ci-calc`). */
  inCalculator: boolean;
  /** `data-ci-placement` of the link or its nearest ancestor, if any. */
  placement?: string | null;
}

/**
 * Public administrations, official gazettes and public operators, matched as
 * the host or a parent domain of it. Not exhaustive on purpose: a council on a
 * bare `<town>.cat` domain cannot be told apart from a private `.cat` site, so
 * those count only when they are listed in a page's sources (by house rule
 * every listed source is official or primary).
 */
export const OFFICIAL_DOMAINS: readonly string[] = [
  // Spanish State: ministries and agencies (*.gob.es covers AEAT, SEPE's sede, Interior, INE's sede…)
  "gob.es", "boe.es", "ine.es", "bde.es", "tesoro.es", "seg-social.es", "sepe.es", "agenciatributaria.es",
  "aemet.es", "dgt.es", "juntaelectoralcentral.es", "congreso.es", "senado.es", "poderjudicial.es", "cnmc.es",
  // State-owned operators
  "ree.es", "adif.es", "renfe.com", "aena.es", "loteriasyapuestas.es",
  // Catalonia
  "gencat.cat", "parlament.cat", "transparenciacatalunya.cat", "idescat.cat", "meteo.cat", "icgc.cat",
  "diba.cat", "dipta.cat", "ddgi.cat", "diputaciolleida.cat", "amb.cat", "ambmobilitat.cat",
  "barcelona.cat", "bcn.cat", "seu-e.cat", "aoc.cat", "paeria.cat", "tmb.cat", "fgc.cat", "atm.cat",
  // The other communities and their gazettes
  "gva.es", "juntadeandalucia.es", "xunta.gal", "aragon.es", "jcyl.es", "comunidad.madrid", "madrid.es", "bocm.es",
  "euskadi.eus", "bizkaia.eus", "gipuzkoa.eus", "araba.eus", "navarra.es", "larioja.org", "caib.es",
  "gobiernodecanarias.org", "carm.es", "borm.es", "castillalamancha.es", "jccm.es", "juntaex.es",
  "asturias.es", "cantabria.es", "ceuta.es", "melilla.es",
  // European Union
  "europa.eu",
];

/** The host without `www.`, if it is an official domain; otherwise null. */
export function officialDomain(host: string): string | null {
  const h = host.toLowerCase().replace(/^www\./, "");
  if (!h) return null;
  return OFFICIAL_DOMAINS.some((d) => h === d || h.endsWith(`.${d}`)) ? h : null;
}

const CHANNEL_CONTEXTS: readonly ChannelLinkContext[] = ["article_box", "daily_box", "footer", RETURN_STEP_PLACEMENT];

function channelContext(placement: string | null | undefined): ChannelLinkContext {
  return CHANNEL_CONTEXTS.find((c) => c === placement) ?? "other";
}

function sameChannel(url: URL, channelUrl: string): boolean {
  try {
    const ours = new URL(channelUrl);
    return url.hostname.replace(/^www\./, "") === ours.hostname.replace(/^www\./, "") && url.pathname.replace(/\/$/, "") === ours.pathname.replace(/\/$/, "");
  } catch {
    return false;
  }
}

function isIcsPath(pathname: string): boolean {
  return pathname.startsWith("/ics/") && pathname.endsWith(".ics");
}

/** What the "keep it" block (`data-ci-placement="return_step"`) says about a link: its position, family and target type. */
export interface ReturnStepClick {
  href: string;
  siteHost: string;
  locale: string;
  placement?: string | null;
  /** `data-ci-position` of the block. */
  position?: string | null;
  /** `data-ci-family` of the block. */
  family?: string | null;
  /** `data-ci-target` of the link. */
  target?: string | null;
}

/**
 * The extra event a click in the "keep it" block sends (components/ReturnStep.tsx),
 * and since 1 Dec 2026 a click in the rebuilt next-step box (components/NextStep.tsx with a `measure`):
 * `next_step_click` with the block position and the link's target type, all
 * checked against closed lists (a value outside them sends nothing).
 * `classifyLinkClick` still reports the WhatsApp link as whatsapp_channel_click.
 */
export function classifyReturnStepClick(click: ReturnStepClick): AnalyticsEvent | null {
  // 1 Dec 2026: the rebuilt next-step box too (plan 9.1); the old box has no `data-ci-position`, so it sends nothing here.
  if (click.placement !== RETURN_STEP_PLACEMENT && click.placement !== NEXT_STEP_PLACEMENT) return null;
  const block_position = RETURN_POSITIONS.find((p) => p === click.position);
  const step_family = RETURN_FAMILIES.find((f) => f === click.family);
  const target_type = RETURN_TARGETS.find((t) => t === click.target);
  if (!block_position || !step_family || !target_type) return null;
  let url: URL;
  try {
    url = new URL(click.href);
  } catch {
    return null;
  }
  const own = url.hostname.toLowerCase().replace(/^www\./, "") === click.siteHost.toLowerCase().replace(/^www\./, "");
  return {
    name: "next_step_click",
    params: { block_position, target_type, step_family, ...(own ? { link_url: safePath(url.pathname) } : {}), locale: click.locale },
  };
}

/**
 * A tap on the school calendar's "go to your community" list: `school_region_jump`
 * with the community slug, only when the link sits in that list and its hash is
 * `#ccaa-<slug>` of a community on the closed list.
 */
export function classifySchoolJumpClick(click: { href: string; locale: string; placement?: string | null }): AnalyticsEvent | null {
  if (click.placement !== SCHOOL_JUMP_PLACEMENT) return null;
  let url: URL;
  try {
    url = new URL(click.href);
  } catch {
    return null;
  }
  if (!url.hash.startsWith(`#${SCHOOL_ROW_PREFIX}`)) return null;
  const slug = url.hash.slice(SCHOOL_ROW_PREFIX.length + 1);
  const region = SCHOOL_JUMP_REGIONS.find((r) => r === slug);
  return region ? { name: "school_region_jump", params: { region, locale: click.locale } } : null;
}

/** Map hosts a contact block links to (the recycling-centre pages use OpenStreetMap). */
const MAP_HOSTS: readonly string[] = ["openstreetmap.org", "google.com", "maps.google.com", "maps.apple.com"];

/**
 * A tap in a place's contact block (`data-ci-placement="place_contact"`, 2 Dec 2026):
 * `place_contact_click` with `method` "phone" (a tel: link), "map" (a map host) or
 * "web" (any other http(s) link). Nothing outside the block, nothing for other schemes.
 */
export function classifyPlaceContactClick(click: { href: string; locale: string; placement?: string | null }): AnalyticsEvent | null {
  if (click.placement !== PLACE_CONTACT_PLACEMENT) return null;
  let url: URL;
  try {
    url = new URL(click.href);
  } catch {
    return null;
  }
  if (url.protocol === "tel:") return { name: "place_contact_click", params: { method: "phone", locale: click.locale } };
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const map = MAP_HOSTS.some((h) => host === h || host.endsWith(`.${h}`)) && (host !== "google.com" || url.pathname.startsWith("/maps"));
  return { name: "place_contact_click", params: { method: map ? "map" : "web", locale: click.locale } };
}

/** The event a click on this link sends, or null when the link is not measured. */
export function classifyLinkClick(click: LinkClick): AnalyticsEvent | null {
  let url: URL;
  try {
    url = new URL(click.href);
  } catch {
    return null;
  }
  const site = click.siteHost.toLowerCase().replace(/^www\./, "");
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const locale = click.locale;

  // Calendar feeds first: the webcal:// and Google links point at our own /ics/ path.
  // The compact line at the top of a town page (plan 9.4) adds link_context "ics_top".
  const icsTop: { link_context?: typeof ICS_TOP_PLACEMENT } = click.placement === ICS_TOP_PLACEMENT ? { link_context: ICS_TOP_PLACEMENT } : {};
  if (url.protocol === "webcal:" && host === site && isIcsPath(url.pathname)) {
    return { name: "ics_subscribe_click", params: { method: "apple", locale, ...icsTop } };
  }
  if (host === "calendar.google.com") {
    const cid = url.searchParams.get("cid") ?? "";
    if (cid.includes("/ics/")) return { name: "ics_subscribe_click", params: { method: "google", locale, ...icsTop } };
    return null;
  }
  if ((url.protocol === "https:" || url.protocol === "http:") && host === site) {
    if (isIcsPath(url.pathname)) return { name: "ics_subscribe_click", params: { method: "download", locale, ...icsTop } };
    // Our own page, from an onward-links box: the box's placement and the target path only.
    const related = RELATED_LINK_CONTEXTS.find((c) => c === click.placement);
    return related ? { name: "related_content_click", params: { link_context: related, link_url: safePath(url.pathname), locale } } : null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  if (sameChannel(url, click.channelUrl)) {
    return { name: "whatsapp_channel_click", params: { link_context: channelContext(click.placement), locale } };
  }

  const official = officialDomain(host);
  if (click.inSources || official) {
    const link_context: OfficialLinkContext = click.inSources ? "sources" : click.inCalculator ? "calculator" : "content";
    return { name: "outbound_official_source_click", params: { link_domain: host, link_context, locale } };
  }
  return null;
}
