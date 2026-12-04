import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { PageByline } from "@/components/PageByline";
import { PlacePhoto } from "@/components/PlacePhoto";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { PreferredSource } from "@/components/share/PreferredSource";
import { renderInline } from "@/lib/content/inline";
import { hubPhoto } from "@/lib/content/place-photos";
import { getMessages } from "@/lib/i18n";
import { hubPath as electionsHubPath } from "@/lib/programmatic/elections/paths";
import { NEXT, YEAR, regionalDays, type HolidayRow } from "@/lib/programmatic/holidays/data";
import { englishTowns, isLargestTown } from "@/lib/programmatic/holidays/english";
import { enName, englishHubCopy, town2027Cell } from "@/lib/programmatic/holidays/english-copy";
import { workCalendarLine } from "@/lib/programmatic/holidays/copy";
import { weekdayDayMonth } from "@/lib/programmatic/holidays/format";
import { joinList } from "@/lib/programmatic/holidays/names";
import { GUIDES } from "@/lib/programmatic/holidays/links";
import { holidayDataDate, hubPath, municipalityPath } from "@/lib/programmatic/holidays/paths";
import { REPORT_COPY, reportPath } from "@/lib/programmatic/holidays/report-copy";
import type { SnapshotMunicipality } from "@/lib/programmatic/holidays/types";

import { DateQuestions, GuideLinks, HolidayTable, HubFaq, Sources } from "./parts";
import { purisimaLine } from "@/lib/content/batch02/purisima-link";

/**
 * `/en/holidays/`: Catalonia's bank holidays for this year and next, and the
 * local holidays of the English towns (the 11 largest and the resorts), each
 * linked to its page. The Catalan and Spanish hubs list every town.
 */

export function englishHubCrumbs(): Crumb[] {
  return [
    { label: getMessages("en").common.home, href: "/en/" },
    { label: englishHubCopy().breadcrumb, href: hubPath("en") },
  ];
}

function regionalRows(year: number): HolidayRow[] {
  return regionalDays(year).map((d) => ({ date: d.date, kind: "catalonia" as const, name: d.name.en }));
}

function TownTable({ towns, cols }: { towns: SnapshotMunicipality[]; cols: { town: string; comarca: string; days: string; days2027: string; pending: string } }) {
  return (
    <div className="ci-table-scroll mt-4">
      <table className="ci-local-table">
        <thead>
          <tr>
            <th scope="col">{cols.town}</th>
            <th scope="col">{cols.days}</th>
            <th scope="col">{cols.days2027}</th>
            <th scope="col">{cols.comarca}</th>
          </tr>
        </thead>
        <tbody>
          {towns.map((m) => (
            <tr key={m.slug}>
              <th scope="row" className="font-normal">
                <Link href={municipalityPath("en", m.slug)}>{enName(m)}</Link>
              </th>
              <td>
                {joinList(m.local.map((d) => weekdayDayMonth(d, "en")), "en")}
                {m.nuclei.length > 0 ? <small className="block text-[var(--color-muted)]">Own days in {joinList(m.nuclei.map((n) => n.name), "en")}</small> : null}
              </td>
              {/* 4 Dec 2026: the 2027 days in the same states as the town page (english-copy.ts town2027Cell). */}
              <td>
                {(() => {
                  const c = town2027Cell(m);
                  if (!c.days) return <span className="text-[var(--color-muted)]">{c.state === "pending" ? cols.pending : "—"}</span>;
                  return (
                    <>
                      {c.days}
                      {c.nuclei.length > 0 ? <small className="block text-[var(--color-muted)]">Own days in {joinList(c.nuclei, "en")}</small> : null}
                    </>
                  );
                })()}
              </td>
              <td>{m.comarca}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EnglishHubPage() {
  const t = englishHubCopy();
  const towns = englishTowns();
  const largest = towns.filter((m) => isLargestTown(m));
  const resorts = [...towns.filter((m) => !isLargestTown(m))].sort((a, b) => enName(a).localeCompare(enName(b), "en"));

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={englishHubCrumbs()} locale="en" />
          <h1 className="ci-measure">{t.h1}</h1>
          <p className="ci-measure mt-4 text-lg text-[var(--color-ink-soft)]">{t.lead}</p>
          <PageByline locale={"en"} path={crumbPath(englishHubCrumbs())} name={t.h1} reviewedOn={holidayDataDate()} photo={hubPhoto("holidays", "en") !== null} />
          <ShareBar locale="en" path={crumbPath(englishHubCrumbs())} title={t.h1} contentType="holidays_hub" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <h2 id="catalonia-2026">{t.regionalTitle(YEAR)}</h2>
          <HolidayTable rows={regionalRows(YEAR)} locale="en" caption={t.regionalCaption(YEAR)} />
          <h2 id="catalonia-2027">{t.regionalTitle(NEXT)}</h2>
          <HolidayTable rows={regionalRows(NEXT)} locale="en" caption={t.regionalCaption(NEXT)} />
          {t.barcelona2027 ? <p>{renderInline(t.barcelona2027)}</p> : null}
          {t.aran ? <p>{t.aran}</p> : null}
          <p>
            {t.bridges.before}
            <Link href={GUIDES.bridges2027.en}>{t.bridges.label}</Link>
            {t.bridges.after}
          </p>
          <p>{renderInline(workCalendarLine("en"))}</p>
          {/* The data report (lib/programmatic/holidays/report.ts), 18 Nov 2026. */}
          <p>
            <Link href={reportPath("en")}>{REPORT_COPY.en.hubLink}</Link>
          </p>
          {/* Google's "Add to favorites" line after the answer (plan 14.1, share/PreferredSource.tsx); no ad box on this page. */}
          <PreferredSource locale="en" />

          {/* A licensed photograph of a festa major (lib/content/place-photos.ts), after both calendars; lazy-loaded. */}
          <PlacePhoto photo={hubPhoto("holidays", "en")} locale="en" />

          <h2 id="towns">{t.townsTitle}</h2>
          <p>{t.townsLead}</p>
          <h3 id="largest">{t.largestTitle}</h3>
          <TownTable towns={largest} cols={t.cols} />
          <h3 id="resorts">{t.resortsTitle}</h3>
          <TownTable towns={resorts} cols={t.cols} />
          {t.withoutDays ? <p>{t.withoutDays}</p> : null}
          <p>
            {t.selection.before}
            <a href={t.selection.href} rel="noopener" target="_blank">
              {t.selection.label}
            </a>
            {t.selection.after}
            <Link href={electionsHubPath("en")}>{t.selection.electionsLabel}</Link>.
          </p>
          <p>
            {t.editions}{" "}
            <Link href={hubPath("ca")} hrefLang="ca">
              in Catalan
            </Link>
            {", "}
            <Link href={hubPath("es")} hrefLang="es">
              in Spanish
            </Link>
            . {t.next}
          </p>
          <p>{renderInline(t.easter)}</p>
          {/* 28 Nov 2026 (audit actions 4-5): the December bridge in the searched words; remove by 10 Dec (lib/content/batch02/purisima-link.ts). */}
          <p>{renderInline(purisimaLine("en"))}</p>
        </div>

        <section className="mt-12" aria-labelledby="ci-hol-dates">
          <h2 id="ci-hol-dates">{t.datesTitle}</h2>
          <DateQuestions locale="en" />
        </section>

        {/* 27 Nov 2026: the questions people search with, answered from the tables above (lib/programmatic/holidays/hub-faq.ts). */}
        <HubFaq locale="en" />

        <GuideLinks keys={["holidayToday", "workCalendar", "localHolidays", "shops", "metroHours", "strikes", "decemberBridge", "school"]} locale="en" title={t.guidesTitle} />

        <Sources keys={["localOrder", "amendment", "openData", "regional2026", "regional2027", "population"]} locale="en" title={t.sourcesTitle} />
        <ShareBar locale="en" path={crumbPath(englishHubCrumbs())} title={t.h1} contentType="holidays_hub" variant="full" />
      </div>
    </article>
  );
}
