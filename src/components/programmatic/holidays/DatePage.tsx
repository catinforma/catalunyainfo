import Link from "next/link";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { CalculatorLine } from "@/components/CalculatorLine";
import { ContinueReading } from "@/components/ContinueReading";
import { NextStep } from "@/components/NextStep";
import { PageByline } from "@/components/PageByline";
import { ShareBar, crumbPath } from "@/components/share/ShareBar";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { dateCalculatorLine } from "@/lib/engagement/calculator-line";
import { dateOnward } from "@/lib/engagement/continue-templates";
import { dateNextPath, nextDatePage, previousDatePage } from "@/lib/engagement/next-path";
import { getMessages } from "@/lib/i18n";
import { DATE_UI, dateQuestion } from "@/lib/programmatic/holidays/copy";
import { dateContent } from "@/lib/programmatic/holidays/dates";
import { isTranche4 } from "@/lib/programmatic/holidays/dates-2027";
import { hasEnglishPage } from "@/lib/programmatic/holidays/english";
import { longDate, type DateLocale } from "@/lib/programmatic/holidays/format";
import { esName } from "@/lib/programmatic/holidays/names";
import { datePageDataDate, datePath, hubPath, municipalityPath, sameDayIn2026, sameDayIn2027, type DatePage as DatePageIso } from "@/lib/programmatic/holidays/paths";
import { dec7SpainBlock, type Dec7SpainBlock } from "@/lib/programmatic/holidays/dec7-spain";
import { dec8Block, type Dec8Block } from "@/lib/programmatic/holidays/dec8-spain";
import { christmasOpensBlock, type ChristmasOpensBlock, type OpensLink } from "@/lib/programmatic/holidays/christmas-opens";
import { cataloniaNextAfterPast } from "@/lib/programmatic/holidays/past-day";
import { top3DayBlock, type Top3DayBlock } from "@/lib/programmatic/holidays/top3-day";
import { restOfSpainLabel } from "@/lib/programmatic/spain-2027/day-copy";
import { restOfSpainLabelIntl } from "@/lib/programmatic/spain-2027/day-copy-intl";
import { hasDayPage } from "@/lib/programmatic/spain-2027/days";
import { spainDayPath } from "@/lib/programmatic/spain-2027/paths";
import { isLowDemandPath } from "@/lib/seo/low-demand";

import { DateQuestions, GuideLinks, Sources, type SourceKey } from "./parts";
import { PastDayNotice } from "./PastDayNotice";

/** The question before the link to the Spain-wide day page. */
const REST_OF_SPAIN: Record<DateLocale, string> = { ca: "I a la resta d'Espanya?", es: "¿Y en el resto de España?", en: "And in the rest of Spain?" };

/** Day to day (plan 9.2, 1 Dec 2026): the date pages before and after this one, in date order. */
const DAY_TO_DAY: Record<DateLocale, { label: string; prev: string; next: string }> = {
  ca: { label: "Data anterior i següent", prev: "Data anterior", next: "Data següent" },
  es: { label: "Fecha anterior y siguiente", prev: "Fecha anterior", next: "Fecha siguiente" },
  en: { label: "Previous and next date", prev: "Previous date", next: "Next date" },
};

/** The lead-in before the link from a 2027 date page to the same day in 2026. */
const SAME_DAY_2026: Record<DateLocale, string> = { ca: "Busques el 2026?", es: "¿Buscas el de 2026?", en: "Looking for 2026?" };
/** The lead-in before the link from the 7 and 8 December 2026 pages to the same day in 2027 (the reverse of the one above). */
const SAME_DAY_2027: Record<DateLocale, string> = { ca: "Busques el 2027?", es: "¿Buscas el de 2027?", en: "Looking for 2027?" };

export function dateCrumbs(iso: DatePageIso, locale: DateLocale): Crumb[] {
  const ui = DATE_UI[locale];
  return [
    { label: getMessages(locale).common.home, href: `/${locale}/` },
    { label: ui.breadcrumbParent, href: hubPath(locale) },
    { label: dateQuestion(iso, locale), href: datePath(locale, iso) },
  ];
}

/** The town page a place on the list links to: every town in ca/es, the English selection in English. */
function placeHref(slug: string | null, locale: DateLocale): string | null {
  if (!slug) return null;
  if (locale === "en") return hasEnglishPage(slug) ? municipalityPath("en", slug) : null;
  return municipalityPath(locale, slug);
}

function Top3Day({ b }: { b: Top3DayBlock }) {
  return (
    <section aria-labelledby="top3-rest-of-spain">
      <h2 id="top3-rest-of-spain">{b.heading}</h2>
      <p>{b.intro}</p>
      <div className="ci-table-scroll mt-4">
        <table className="ci-local-table">
          <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{b.regionsCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{b.regionHead[0]}</th>
              <th scope="col">{b.regionHead[1]}</th>
            </tr>
          </thead>
          <tbody>
            {b.regions.map((r) => (
              <tr key={r.place}>
                <th scope="row" className="font-normal">
                  {r.place}
                </th>
                <td>{r.holiday}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {b.cities.length > 0 ? (
        <div className="ci-table-scroll mt-4">
          <table className="ci-local-table">
            <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{b.citiesCaption}</caption>
            <thead>
              <tr>
                {b.cityHead.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.cities.map((r) => (
                <tr key={r.city.slug}>
                  <th scope="row" className="font-normal">
                    {r.href ? <Link href={r.href}>{r.name}</Link> : r.name}
                  </th>
                  <td>{r.community}</td>
                  <td>{r.holiday}</td>
                  <td>{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {b.more ? (
        <p>
          {b.more.before}
          <Link href={b.more.href}>{b.more.label}</Link>
          {b.more.after}
        </p>
      ) : null}
    </section>
  );
}

/** 4 Dec 2026 (39C, lib/programmatic/holidays/dec7-spain.ts): 7 December 2026 only, where in Spain it is a holiday, with each bulletin. */
function Dec7Spain({ b }: { b: Dec7SpainBlock }) {
  return (
    <section aria-labelledby="donde-es-festivo-7-diciembre">
      <h2 id="donde-es-festivo-7-diciembre">{b.heading}</h2>
      <p>{b.intro}</p>
      <div className="ci-table-scroll mt-4">
        <table className="ci-local-table">
          <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{b.caption}</caption>
          <thead>
            <tr>
              {b.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.rows.map((r) => (
              <tr key={r.place}>
                <th scope="row" className="font-normal">
                  {r.place}
                </th>
                <td>
                  <a href={r.text.href} rel="noopener">
                    {r.text.label}
                  </a>
                  {r.silentNote ? ` (${r.silentNote})` : null}
                </td>
                <td>{r.bulletin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>{b.working}</p>
      <p className="text-sm text-[var(--color-muted)]">{b.note}</p>
    </section>
  );
}

/** 4 Dec 2026 (41A, lib/programmatic/holidays/dec8-spain.ts): 8 December 2026 only, the Spain-wide question as searched, with the BOE. */
function Dec8Answer({ b }: { b: Dec8Block }) {
  return (
    <p>
      <strong>{b.question}</strong> {b.answer.before}
      <a href={b.answer.boe.href} rel="noopener">
        {b.answer.boe.label}
      </a>
      {b.answer.after}
    </p>
  );
}

/** 4 Dec 2026 (41A): what opens and closes on 8 December in Catalonia, then the 5-8 December bridge here and in the rest of Spain. */
function Dec8Day({ b }: { b: Dec8Block }) {
  return (
    <>
      <section aria-labelledby="que-abre-8-diciembre">
        <h2 id="que-abre-8-diciembre">{b.opensHeading}</h2>
        <ul>
          {b.opens.map((item) => (
            <li key={item.what}>
              <strong>{item.what}:</strong> {item.text}
              {item.link ? (
                <>
                  {" "}
                  <Link href={item.link.href}>{item.link.label}</Link>.
                </>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="puente-5-8-diciembre">
        <h2 id="puente-5-8-diciembre">{b.bridgeHeading}</h2>
        <div className="ci-table-scroll mt-4">
          <table className="ci-local-table">
            <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{b.bridgeCaption}</caption>
            <thead>
              <tr>
                {b.bridgeHead.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.bridgeRows.map((r) => (
                <tr key={r.day}>
                  <th scope="row" className="font-normal">
                    {r.day}
                  </th>
                  <td>{r.catalonia}</td>
                  <td>{r.spain}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {b.bridgeAfter.before}
          <Link href={b.bridgeAfter.link.href}>{b.bridgeAfter.link.label}</Link>
          {b.bridgeAfter.after}
        </p>
      </section>
    </>
  );
}

/** 4 Dec 2026 (43A): an internal page link or an official source, opened as such. */
function OpensAnchor({ link }: { link: OpensLink }) {
  return link.external ? (
    <a href={link.href} rel="noopener">
      {link.label}
    </a>
  ) : (
    <Link href={link.href}>{link.label}</Link>
  );
}

/** 4 Dec 2026 (43A, lib/programmatic/holidays/christmas-opens.ts): the shop question as searched, under the answer. */
function ChristmasOpensAnswer({ b }: { b: ChristmasOpensBlock }) {
  return (
    <p>
      <strong>{b.question}</strong> {b.answer.before}
      <OpensAnchor link={b.answer.source} />
      {b.answer.after}
    </p>
  );
}

/** 4 Dec 2026 (43A): what opens and closes that day in Catalonia: shops, La Boqueria, metro, buses, trains, schools. */
function ChristmasOpensDay({ b }: { b: ChristmasOpensBlock }) {
  return (
    <section aria-labelledby="que-obre">
      <h2 id="que-obre">{b.heading}</h2>
      <ul>
        {b.items.map((item) => (
          <li key={item.what}>
            <strong>{item.what}:</strong> {item.text}
            {item.link ? (
              <>
                {" "}
                <OpensAnchor link={item.link} />.
              </>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="text-sm">
        {b.moreLabel}
        {b.more.map((m, i) => (
          <span key={m.href}>
            {i > 0 ? " · " : null}
            <Link href={m.href}>{m.label}</Link>
          </span>
        ))}
        .
      </p>
    </section>
  );
}

export function DatePageView({ iso, locale }: { iso: DatePageIso; locale: DateLocale }) {
  const ui = DATE_UI[locale];
  const content = dateContent(iso, locale);
  const top3 = top3DayBlock(iso, locale);
  const dec7Spain = dec7SpainBlock(iso, locale);
  const dec8 = dec8Block(iso, locale);
  const opens = christmasOpensBlock(iso, locale);
  const year = iso.slice(0, 4);
  // Tranche 4 (2027): the order, the BOE's national list, the 2027 shop calendar, the retail law and the
  // school order; then each council whose days are listed, or the DOGC order once it is out.
  const tranche4 = isTranche4(iso);
  const sameDay2026 = sameDayIn2026(iso);
  // Only a 2027 twin that is indexable: no link to a noindex page.
  const twin2027 = sameDayIn2027(iso);
  const sameDay2027 = twin2027 && !isLowDemandPath(datePath(locale, twin2027)) ? twin2027 : null;
  // The next-step box below, for the calculator line (which never repeats a link the box has).
  // 1 Dec 2026 (plan 9.1, lib/engagement/next-path.ts): the rebuilt box, the December bridge or the next date page, a
  // strike that day or the shops, the working-days calculator, the electricity price.
  const step = dateNextPath(iso, locale, datePath(locale, iso), todayInCatalonia());
  // Plan 2.4 (1 Dec 2026): once the date has gone by, the next Catalonia-wide holiday, under the answer.
  const pastNext = cataloniaNextAfterPast(iso, todayInCatalonia(), locale);
  const sources: SourceKey[] = tranche4
    ? ["regional2027", "boe2027", "shopsOrder2027", "retailLaw", "school"]
    : year === "2026"
      ? [
          "regional2026",
          // 31 December: the answer names 1 January 2027; 1 November: the notice
          // names 1 November 2027 (both Ordre EMT/52/2026).
          ...(iso === "2026-12-31" || iso === "2026-11-01" ? (["regional2027"] as const) : []),
          "localOrder",
          "amendment",
          "boe2026",
          "shopsOrder",
          "shops",
          "retailLaw",
          "school",
        ]
      : ["regional2027", "localOrder", "retailLaw", "school"];

  return (
    <article>
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="ci-shell py-5 md:py-8 lg:py-12">
          <Breadcrumbs items={dateCrumbs(iso, locale)} locale={locale} />
          <h1 className="ci-measure">{dateQuestion(iso, locale)}</h1>
          <PageByline locale={locale} path={crumbPath(dateCrumbs(iso, locale))} name={dateQuestion(iso, locale)} reviewedOn={datePageDataDate(iso)} />
          <ShareBar locale={locale} path={crumbPath(dateCrumbs(iso, locale))} title={dateQuestion(iso, locale)} contentType="holidays_date" />
        </div>
      </header>

      <div className="ci-shell py-10">
        <div className="ci-prose">
          <div className="ci-today">
            <p className={`ci-today-answer ${content.holiday ? "is-holiday" : "is-not"}`}>{content.verdict ?? (content.holiday ? ui.yes : ui.no)}</p>
            <p className="ci-today-date">
              <time dateTime={iso}>{longDate(iso, locale)}</time>
            </p>
          </div>
          <PastDayNotice next={pastNext} />
          <p className="ci-lead">{content.answer}</p>
          {/* 4 Dec 2026 (41A): "¿El martes 8 de diciembre es festivo?" answered as searched, with the BOE, on the first screen. */}
          {dec8 ? <Dec8Answer b={dec8} /> : null}
          {/* 4 Dec 2026 (43A): "¿Abren las tiendas el 26 de diciembre?" answered as searched, with the law or the DOGC, on the first screen. */}
          {opens ? <ChristmasOpensAnswer b={opens} /> : null}
          {/* A 2027 page whose day also has a 2026 page: readers asking about the coming
              one land here too ("el 7 de diciembre es festivo en cataluña", 16 Nov 2026). */}
          {sameDay2026 ? (
            <p>
              <strong>{SAME_DAY_2026[locale]}</strong> <Link href={datePath(locale, sameDay2026)}>{dateQuestion(sameDay2026, locale)}</Link>
            </p>
          ) : null}
          {content.answerNote.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {content.notice ? (
            <p>
              {content.notice.before}
              <Link href={content.notice.href}>{content.notice.label}</Link>
              {content.notice.after}
            </p>
          ) : null}
          {content.transportNotice ? (
            <p>
              {content.transportNotice.before}
              <Link href={content.transportNotice.href}>{content.transportNotice.label}</Link>
              {content.transportNotice.after}
            </p>
          ) : null}
          {/* The Spain-wide day page, in this page's own language (body links stay in their language). */}
          {hasDayPage(iso) ? (
            <p>
              <strong>{REST_OF_SPAIN[locale]}</strong>{" "}
              <Link href={spainDayPath(iso, locale)}>{locale === "es" ? restOfSpainLabel(iso) : restOfSpainLabelIntl(iso, locale)}</Link>.
            </p>
          ) : content.restOfSpain ? (
            // 7 and 8 December 2026 (20 Nov 2026): the Spain-wide December bridge page.
            <p>
              <strong>{REST_OF_SPAIN[locale]}</strong> <Link href={content.restOfSpain.href}>{content.restOfSpain.label}</Link>.
            </p>
          ) : null}
          {/* Top-3 portfolio P4 (2 Dec 2026, lib/programmatic/holidays/top3-day.ts): 17 May 2027 outside Catalonia, es and
              en only; the Catalan page is the experiment's control and renders nothing here. */}
          {top3 ? <Top3Day b={top3} /> : null}
          {dec7Spain ? <Dec7Spain b={dec7Spain} /> : null}
          {dec8 ? <Dec8Day b={dec8} /> : null}
          {opens ? <ChristmasOpensDay b={opens} /> : null}
          {/* 25 Nov 2026: 7 and 8 December 2026 link the same day of 2027 (the 2027 page links back to this one). */}
          {sameDay2027 ? (
            <p>
              <strong>{SAME_DAY_2027[locale]}</strong> <Link href={datePath(locale, sameDay2027)}>{dateQuestion(sameDay2027, locale)}</Link>
            </p>
          ) : null}

          {/* The next useful step, rebuilt (lib/engagement/next-path.ts, 1 Dec 2026). */}
          <NextStep step={step} locale={locale} />

          {/* 26 Nov 2026: a section can sit before the local list (Easter Monday 2027: "when is Easter"). */}
          {content.sections.slice(0, content.sectionsBeforeLocal ?? 0).map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}

          <h2 id="local">{content.local.title ?? ui.localTitle}</h2>
          <p>{content.local.text}</p>
          {content.local.places.length > 0 ? (
            <ul className="columns-1 sm:columns-2 lg:columns-3">
              {content.local.places.map((p) => {
                const label = locale === "es" ? esName(p.name) : p.name;
                const parent = p.parent ? (locale === "es" ? esName(p.parent) : p.parent) : null;
                // Every town has a page in ca/es (tranche 3), the English selection in English;
                // a nucleus links its town's, which lists the nucleus's days.
                const href = placeHref(p.slug, locale);
                return (
                  <li key={`${p.name}-${p.parent ?? ""}`}>
                    {href && !parent ? <Link href={href}>{label}</Link> : label}
                    {parent ? (
                      <span className="text-[var(--color-muted)]">
                        {" ("}
                        {href ? <Link href={href}>{parent}</Link> : parent}
                        {")"}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {content.local.note ? <p className="text-sm">{content.local.note}</p> : null}
          {/* 26 Nov 2026 (lib/engagement/calculator-line.ts): a deadline over these holidays, in the working-days calculator. */}
          <CalculatorLine line={dateCalculatorLine(locale, step, todayInCatalonia())} className="my-6" />

          {content.sections.slice(content.sectionsBeforeLocal ?? 0).map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}
          {/* 27 Nov 2026 (batch 8U, lib/engagement/continue-templates.ts): the page for the days ahead (Christmas
              calendar, lottery, New Year's Eve, Reis, then 2027) that no box of this page links, at the end of the answer. */}
          <ContinueReading data={dateOnward(iso, locale, todayInCatalonia())} locale={locale} className="my-6" />
        </div>

        <section className="mt-12" aria-labelledby="ci-hol-other-dates">
          <h2 id="ci-hol-other-dates">{ui.otherDates}</h2>
          {/* Day to day (plan 9.2, 1 Dec 2026): the indexable date pages just before and after this one. */}
          <DayToDay iso={iso} locale={locale} />
          {/* By year, this page's year first: the dates next to it are the first links. */}
          <DateQuestions locale={locale} first={year} exclude={iso} />
          <p className="mt-4">
            <Link href={hubPath(locale)}>{ui.municipalityLink}</Link>
          </p>
        </section>

        <GuideLinks keys={content.guides} locale={locale} title={ui.guidesTitle} />

        <Sources
          keys={sources}
          locale={locale}
          title={ui.sourcesTitle}
          extra={content.extraSources ?? []}
          readOn={datePageDataDate(iso)}
        />
        <ShareBar locale={locale} path={crumbPath(dateCrumbs(iso, locale))} title={dateQuestion(iso, locale)} contentType="holidays_date" variant="full" />
      </div>
    </article>
  );
}

function DayToDay({ iso, locale }: { iso: DatePageIso; locale: DateLocale }) {
  const today = todayInCatalonia();
  const prev = previousDatePage(iso, locale, today);
  const next = nextDatePage(iso, locale, today);
  if (!prev && !next) return null;
  const t = DAY_TO_DAY[locale];
  return (
    <nav aria-label={t.label} className="ci-day-to-day mt-4">
      <ul>
        {prev ? (
          <li>
            <span className="ci-day-to-day-dir">← {t.prev}</span> <Link href={datePath(locale, prev)}>{dateQuestion(prev, locale)}</Link>
          </li>
        ) : null}
        {next ? (
          <li>
            <span className="ci-day-to-day-dir">{t.next} →</span> <Link href={datePath(locale, next)}>{dateQuestion(next, locale)}</Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
