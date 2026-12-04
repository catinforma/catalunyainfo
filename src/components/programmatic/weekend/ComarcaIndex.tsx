import Link from "next/link";

import { Fold } from "@/components/Fold";
import type { Locale } from "@/lib/i18n/config";
import { esName } from "@/lib/programmatic/holidays/names";
import type { AgendaItem } from "@/lib/programmatic/weekend/agenda-list";
import { GENCAT_SOURCE } from "@/lib/programmatic/weekend/agenda-upstream";
import { COMARCA_COPY, SUMMARY_TOWNS, comarcaIndex } from "@/lib/programmatic/weekend/comarca-index";
import { comarcaName, municipality, shippedZones } from "@/lib/programmatic/weekend/data";
import { englishZonePath, zonePath } from "@/lib/programmatic/weekend/paths";
import { zoneById } from "@/lib/programmatic/weekend/zones";

import { Item } from "./AgendaList";

/**
 * This weekend's Generalitat agenda comarca by comarca (lot 43B, 4 Dec 2026),
 * on the Catalonia hubs only. One closed fold per comarca with activities
 * (`components/Fold.tsx`: the rows stay in the server HTML, nothing shifts on
 * load), every row linking the activity's official page. The answer of the
 * page (dates, fairs, day-by-day list) stays above; this is the long list.
 * No Event markup: Google wants it on each event's own page, not on a list.
 */
export function ComarcaIndex({ locale, id, window, today, items, dates }: {
  locale: Locale;
  id: string;
  window: { from: string; to: string };
  today: string;
  items: readonly AgendaItem[];
  /** The page's own date line ("Del divendres 4 de desembre al diumenge 6 de desembre de 2026"). */
  dates: string;
}) {
  const groups = comarcaIndex(items, window, today, comarcaName, shippedZones(), (ine) => municipality(ine)?.comarca);
  if (groups.length === 0) return null;
  const t = COMARCA_COPY[locale];
  const town = (name: string) => (locale === "es" ? esName(name) : name);
  const total = groups.reduce((n, g) => n + g.total, 0);

  return (
    <>
      <h2 id={id}>{t.heading}</h2>
      <p>{t.summary(total, groups.length, dates)}</p>
      <div>
        {groups.map((g) => {
          const zone = g.zone ? zoneById(g.zone) : null;
          const href = zone ? (locale === "en" ? (englishZonePath(zone) ?? zonePath("es", zone)) : zonePath(locale, zone)) : null;
          const english = locale === "en" && zone ? Boolean(englishZonePath(zone)) : false;
          const zoneText = zone
            ? locale === "en"
              ? english
                ? `Things to do in ${zone.name.es} this weekend`
                : t.zoneLink(zone.name.es)
              : t.zoneLink(zone.in[locale])
            : null;
          const hidden = g.total - g.items.length;
          return (
            <Fold
              key={g.code}
              id={g.anchor}
              summary={
                <>
                  {g.name}
                  <span className="font-normal text-[var(--color-muted)]">
                    {" "}
                    ({t.count(g.total, g.free)}) {t.towns(g.towns.slice(0, SUMMARY_TOWNS).map(town), Math.max(0, g.towns.length - SUMMARY_TOWNS))}
                  </span>
                </>
              }
            >
              <ul className="ci-agenda-list">
                {g.items.map((item) => (
                  <Item key={item.id} item={item} locale={locale} showTown multi />
                ))}
              </ul>
              {href && zoneText ? (
                <p className="ci-agenda-more">
                  {hidden > 0 ? `${t.more(hidden)}: ` : null}
                  <Link href={href} hrefLang={locale === "en" && !english ? "es" : undefined}>
                    {zoneText}
                  </Link>
                </p>
              ) : hidden > 0 ? (
                <p className="ci-agenda-more">
                  <a href={GENCAT_SOURCE.url} rel="noopener" target="_blank">
                    {t.more(hidden)} {t.agendaName}
                  </a>
                </p>
              ) : null}
            </Fold>
          );
        })}
      </div>
    </>
  );
}
