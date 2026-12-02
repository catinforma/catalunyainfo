import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { TownHub } from "@/components/TownHub";
import { ShareBar } from "@/components/share/ShareBar";
import { PLACE_CONTACT_PLACEMENT } from "@/lib/analytics/events";
import { townHub } from "@/lib/engagement/town-hub";
import { getMessages } from "@/lib/i18n";
import { hasEnglishPage } from "@/lib/programmatic/holidays/english";
import { municipalityPath } from "@/lib/programmatic/holidays/paths";
import {
  centreDayText,
  centreName,
  dayCell,
  displayTown,
  holidayRuleText,
  kindLabel,
  methodLines,
  nowNote,
  nowText,
  onDay,
  periodLabel,
  phoneText,
  readOnLine,
  streetText,
  townH1,
  townLead,
  localUnknownNote,
  weekdayNames,
  words,
} from "@/lib/programmatic/recycling-centres/copy";
import { SNAPSHOT, dayIn, mapUrl, mobileUnits, neighbours, townToday, type CentreToday } from "@/lib/programmatic/recycling-centres/data";
import { rcHubPath, rcTownPath } from "@/lib/programmatic/recycling-centres/paths";
import type { Centre, PilotTown, RcLocale } from "@/lib/programmatic/recycling-centres/types";
import { wasteLabel } from "@/lib/programmatic/recycling-centres/waste";

export const HUB_CRUMB: Record<RcLocale, string> = { ca: "Deixalleries", es: "Deixalleries (puntos limpios)", en: "Recycling centres" };

export function hubCrumbs(locale: RcLocale): Crumb[] {
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: HUB_CRUMB[locale], href: rcHubPath(locale) },
  ];
}

export function townCrumbs(t: PilotTown, locale: RcLocale): Crumb[] {
  return [...hubCrumbs(locale), { label: displayTown(t, locale), href: rcTownPath(locale, t.slug) }];
}

const SRC: Record<RcLocale, { updated: string; read: string; licence: string; dept: string }> = {
  ca: { updated: "actualitzat", read: "llegit", licence: "Llicència", dept: "Departament de la" },
  es: { updated: "actualizado", read: "leído", licence: "Licencia", dept: "Departament de la" },
  en: { updated: "updated", read: "read", licence: "Licence", dept: "Departament de la" },
};

export function RcSources({ locale }: { locale: RcLocale }) {
  const s = SNAPSHOT.source;
  const w = SRC[locale];
  const day = (iso: string) => onDay(iso, locale);
  return (
    <ol className="ci-sources mt-3">
      <li>
        <a href={s.url} rel="noopener nofollow" target="_blank">
          {s.name} ({s.id})
        </a>
        <span className="text-[var(--color-muted)]">
          {" "}
          — Generalitat de Catalunya. {w.dept} {s.department}. {s.attribution}. {w.updated} {day(s.updatedOn)}, {w.read} {day(SNAPSHOT.readOn)}
        </span>
      </li>
      <li>
        <a href={SNAPSHOT.licence.url} rel="noopener nofollow" target="_blank">
          {w.licence}: {SNAPSHOT.licence.name}
        </a>
      </li>
    </ol>
  );
}

function anchor(c: Centre): string {
  return `centre-${c.id}`;
}

/** Address, phone, map and web of one centre. */
function CentreContact({ c, v }: { c: Centre; v: ReturnType<typeof words> }) {
  const map = mapUrl(c);
  return (
    <ul data-ci-placement={PLACE_CONTACT_PLACEMENT}>
      <li>
        {v.address}: {streetText(c)}
        {c.postcode ? `, ${c.postcode}` : ""} {c.town}
        {map ? (
          <>
            {" "}
            (
            <a href={map} rel="noopener nofollow" target="_blank">
              {v.map}
            </a>
            )
          </>
        ) : null}
      </li>
      {c.phone ? (
        <li>
          {v.phone}: <a href={`tel:+34${c.phone}`}>{phoneText(c.phone)}</a>
        </li>
      ) : null}
      {c.web ? (
        <li>
          {v.web}:{" "}
          <a href={c.web} rel="noopener nofollow" target="_blank">
            {c.web.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </a>
        </li>
      ) : null}
    </ul>
  );
}

/** The weekly table(s) of one centre: one per period, Monday first. */
function WeekTables({ c, t, locale }: { c: Centre; t: PilotTown; locale: RcLocale }) {
  const v = words(t, locale);
  const h = c.hours!;
  const names = weekdayNames(locale);
  return (
    <>
      {h.periods.map((p) => (
        <div key={(p.months ?? []).join("-") || "default"} className="ci-table-scroll mt-3">
          <table className="ci-local-table">
            <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
              {centreName(c, t)} — {periodLabel(p, h.periods, locale)}
            </caption>
            <thead>
              <tr>
                <th scope="col">{v.day}</th>
                <th scope="col">{v.hours}</th>
              </tr>
            </thead>
            <tbody>
              {p.week.map((intervals, i) => (
                <tr key={names[i]}>
                  <th scope="row">{names[i]}</th>
                  <td>{dayCell(intervals, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <p className="mt-3">{holidayRuleText(h, locale)}</p>
    </>
  );
}

function RegisterText({ c, locale, t }: { c: Centre; locale: RcLocale; t: PilotTown }) {
  const v = words(t, locale);
  if (!c.hoursText) return <p>{v.noText}</p>;
  return (
    <details className="mt-2">
      <summary>{v.registerText}</summary>
      <blockquote lang="ca" className="whitespace-pre-line">
        <p>{c.hoursText}</p>
      </blockquote>
    </details>
  );
}

/** One town: today's answer, each centre's week, what it takes, mobile units, holidays, neighbours, method and sources. */
export function RcTownPage({ town, locale, today, time }: { town: PilotTown; locale: RcLocale; today: string; time: string }) {
  const v = words(town, locale);
  const day = dayIn(town.slug, today, locale);
  const now: CentreToday[] = townToday(town, today, time, day);
  const lead = townLead(town, now, day, today, locale);
  const localNote = localUnknownNote(day, today, locale);
  const h1 = townH1(town, locale);
  const path = rcTownPath(locale, town.slug);
  const readableCentres = town.centres.filter((c) => c.hours);
  const others = town.centres.filter((c) => !c.hours);
  const mobile = mobileUnits(town);
  const near = neighbours(town);
  const holidayHref = locale !== "en" || hasEnglishPage(town.slug) ? municipalityPath(locale, town.slug) : null;
  const special = readableCentres[0]?.special ?? [];
  const general = readableCentres[0]?.general ?? [];
  const single = now.length === 1 ? now[0]! : null;

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={townCrumbs(town, locale)} locale={locale} />
          <h1 className="ci-measure">{h1}</h1>
          <p className="ci-measure ci-lead mt-3 text-lg">
            <strong>{lead}</strong>
            {single?.now && single.now.state !== "closed-all-day" ? ` ${nowText(single.now, time, locale)}` : ""}
          </p>
          {localNote ? <p className="ci-measure mt-2 text-sm">{localNote}</p> : null}
          {single ? (
            <dl className="ci-facts ci-measure mt-5" data-ci-placement={PLACE_CONTACT_PLACEMENT}>
              <div className="contents">
                <dt>{v.address}</dt>
                <dd>
                  {streetText(single.centre)}
                  {single.centre.postcode ? `, ${single.centre.postcode}` : ""}
                </dd>
              </div>
              {single.centre.phone ? (
                <div className="contents">
                  <dt>{v.phone}</dt>
                  <dd>
                    <a href={`tel:+34${single.centre.phone}`}>{phoneText(single.centre.phone)}</a>
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : null}
          <p className="ci-measure mt-3 text-xs text-[var(--color-muted)]">{nowNote(locale)}</p>
          <ShareBar locale={locale} path={path} title={h1} contentType="recycling_centres_town" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          {now.length > 1 ? (
            <>
              <h2 id="avui">{v.today}</h2>
              <div className="ci-table-scroll mt-4">
                <table className="ci-local-table">
                  <thead>
                    <tr>
                      <th scope="col">{v.centre}</th>
                      <th scope="col">{v.todayCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {now.map((ct) => (
                      <tr key={ct.centre.id}>
                        <th scope="row">
                          <a href={`#${anchor(ct.centre)}`}>{centreName(ct.centre, town)}</a>
                        </th>
                        <td>
                          {caFirst(centreDayText(ct, day, town, locale), locale)}
                          {ct.now && ct.now.state !== "closed-all-day" ? ` ${nowText(ct.now, time, locale)}` : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          <h2 id="horari">{v.week}</h2>
          {readableCentres.map((c) => (
            <section key={c.id} id={anchor(c)} aria-labelledby={`${anchor(c)}-h`}>
              <h3 id={`${anchor(c)}-h`}>
                {centreName(c, town)}
                {c.kind !== "deixalleria" ? <span className="text-sm text-[var(--color-muted)]"> · {kindLabel(c, locale)}</span> : null}
              </h3>
              <CentreContact c={c} v={v} />
              <WeekTables c={c} t={town} locale={locale} />
              <RegisterText c={c} locale={locale} t={town} />
            </section>
          ))}

          <h2 id="festius">{v.holidays}</h2>
          <p>{readableCentres.length === 1 ? holidayRuleText(readableCentres[0]!.hours!, locale) : null}</p>
          {readableCentres.length > 1 ? (
            <ul>
              {readableCentres.map((c) => (
                <li key={c.id}>
                  {centreName(c, town)}: {holidayRuleText(c.hours!, locale)}
                </li>
              ))}
            </ul>
          ) : null}
          {holidayHref ? (
            <p>
              <Link href={holidayHref}>{v.holidayLink}</Link>
            </p>
          ) : null}

          <h2 id="residus">{v.accepts}</h2>
          <p>{v.acceptsNote}</p>
          <h3>{v.special}</h3>
          <ul>
            {special.map((w) => (
              <li key={w}>{wasteLabel(w, locale)}</li>
            ))}
          </ul>
          <h3>{v.general}</h3>
          <ul>
            {general.map((w) => (
              <li key={w}>{wasteLabel(w, locale)}</li>
            ))}
          </ul>

          <h2 id="mobil">{v.mobile}</h2>
          {mobile.own.length ? (
            <ul>
              {mobile.own.map((c) => (
                <li key={c.id}>
                  <strong>{centreName(c, town)}</strong>
                  {c.phone ? ` · ${phoneText(c.phone)}` : ""}
                  {c.hoursText ? (
                    <>
                      {" "}
                      · <q lang="ca" className="whitespace-pre-line">{c.hoursText}</q>
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p>{v.mobileNone}</p>
          )}
          {mobile.comarca.length ? (
            <>
              <h3>{v.mobileComarca}</h3>
              <ul>
                {mobile.comarca.map((c) => (
                  <li key={c.id}>
                    {centreName(c, { name: c.town })} ({c.town}){c.phone ? ` · ${phoneText(c.phone)}` : ""}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p>{mobile.own.some((c) => c.hoursText) ? v.mobileOwnText : v.mobileNote}</p>

          {others.length ? (
            <>
              <h2 id="altres-punts">{v.others}</h2>
              <p>{v.othersNote}</p>
              {others.map((c) => (
                <section key={c.id} id={anchor(c)}>
                  <h3>{centreName(c, town)}</h3>
                  <CentreContact c={c} v={v} />
                  {c.hoursText ? (
                    <blockquote lang="ca" className="whitespace-pre-line">
                      <p>{c.hoursText}</p>
                    </blockquote>
                  ) : (
                    <p>{v.noText}</p>
                  )}
                </section>
              ))}
            </>
          ) : null}

          {near.length ? (
            <>
              <h2 id="a-prop">{v.near}</h2>
              <ul>
                {near.map((t) => (
                  <li key={t.slug}>
                    <Link href={rcTownPath(locale, t.slug)}>{displayTown(t, locale)}</Link>
                  </li>
                ))}
              </ul>
              <p>
                <Link href={rcHubPath(locale)}>{v.hub}</Link>
              </p>
            </>
          ) : null}

          <TownHub hub={townHub(town.slug, locale, "recycling", today)} />

          <h2 id="metode">{v.method}</h2>
          <ul>
            {methodLines(locale, SNAPSHOT.readOn, SNAPSHOT.source.updatedOn).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <section className="mt-12" aria-labelledby="fonts">
            <h2 id="fonts" className="font-sans text-base font-semibold">
              {v.sources}
            </h2>
            <RcSources locale={locale} />
            <p className="mt-3 text-sm text-[var(--color-muted)]">{readOnLine(locale, SNAPSHOT.readOn)}</p>
            <SourcesPolicyLink locale={locale} />
          </section>

          <ShareBar locale={locale} path={path} title={h1} contentType="recycling_centres_town" variant="full" />
        </div>
      </div>
    </article>
  );
}

/** Table cells start with a capital: "Obre de 9 a 20 h.", "It opens …" -> "Opens …". */
function caFirst(text: string, locale: RcLocale): string {
  const s = locale === "en" ? text.replace(/^it /, "") : text;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
