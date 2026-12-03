import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { ContactForm } from "@/components/ContactForm";
import { Fold } from "@/components/Fold";
import { Calculator } from "@/components/blocks/Calculator";
import { CalendarBlock } from "@/components/blocks/CalendarBlock";
import { ConditionsMap } from "@/components/blocks/ConditionsMap";
import { TransportPassSelector } from "@/components/blocks/TransportPassSelector";
import { HolidayToday } from "@/components/blocks/HolidayToday";
import { MetroTonight } from "@/components/blocks/MetroTonight";
import { WeekendAgenda } from "@/components/blocks/WeekendAgenda";
import { LocalHolidays } from "@/components/blocks/LocalHolidays";
import { ShopsChristmas } from "@/components/blocks/ShopsChristmas";
import { ParkingToday } from "@/components/blocks/ParkingToday";
import { RailStrikeNext } from "@/components/blocks/RailStrikeNext";
import { strikeTomorrowLine } from "@/lib/content/batch02/strikes";
import { ShopsToday } from "@/components/blocks/ShopsToday";
import { shopsSundaysBlocks } from "@/lib/content/batch02/shops-sundays";
import { todayInCatalonia } from "@/lib/content/holidays/calendar";
import { ReservoirLevels } from "@/components/blocks/ReservoirLevels";
import { SchoolCalendar } from "@/components/blocks/SchoolCalendar";
import { ClockChange } from "@/components/blocks/ClockChange";
import { MunicipalElections } from "@/components/blocks/MunicipalElections";
import { ElectionHistory } from "@/components/blocks/ElectionHistory";
import { TouristTaxCalculator } from "@/components/blocks/TouristTaxCalculator";
import { LivingNativities } from "@/components/blocks/LivingNativities";
import { SnowDepth } from "@/components/blocks/SnowDepth";
import { CandidateLists } from "@/components/blocks/CandidateLists";
import { SpainSchoolCalendar } from "@/components/blocks/SpainSchoolCalendar";
import type { Block, Body } from "@/lib/content/blocks";
import { headingId } from "@/lib/content/blocks";
import { resolveDateWindows } from "@/lib/content/date-window";
import { resolveElectionPhased } from "@/lib/content/election-phased";
import { renderInline, safeHref } from "@/lib/content/inline";
import type { EntrySummary, MediaView, SourceView } from "@/lib/content/types";
import { HTML_LANG, LOCALES, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n";

/**
 * Everything the renderer needs, resolved once by the page. No block issues a
 * query of its own.
 */
export interface BlockContext {
  locale: Locale;
  media: Map<string, MediaView>;
  related: Map<string, EntrySummary>;
  sources: Map<string, SourceView>;
  /** Published sibling translations (site-relative hrefs), for the `languageLinks` line. */
  translations?: Partial<Record<Locale, string>>;
}

/** The `languageLinks` line: each label in its own language. */
const LANGUAGE_LINE_LABEL: Record<Locale, string> = {
  ca: "En català",
  es: "En castellano",
  en: "In English",
};

export interface BodyInsert {
  at: number;
  node: ReactNode;
  /** Render the node in the place of the block at `at` instead of before it (27 Nov 2026: the "Continua llegint" list, components/ContinueReading.tsx). */
  replace?: boolean;
}

/**
 * `insert` puts server-rendered nodes inside the same prose column, before
 * the block at `at` (EntryArticle's "next useful step", after the answer), or
 * in its place with `replace`.
 */
export function BlockRenderer({ body, context, insert }: { body: Body; context: BlockContext; insert?: BodyInsert | readonly (BodyInsert | undefined)[] }) {
  const inserts = (Array.isArray(insert) ? insert : [insert]).filter((item): item is BodyInsert => Boolean(item));
  const at = (index: number) => {
    const here = inserts.filter((item) => item.at === index);
    return {
      nodes: here.map((item, i) => <Fragment key={`insert-${i}`}>{item.node}</Fragment>),
      replaced: here.some((item) => item.replace),
    };
  };
  // 3 Dec 2026 (lot 33B): `foldStart` … `foldEnd` render as one closed <details> (components/Fold.tsx).
  // An insert (ad, next step, keep reading) whose place falls inside a fold goes before it: nothing
  // the page adds is ever hidden in a closed fold.
  const out: ReactNode[] = [];
  for (let index = 0; index < body.length; index += 1) {
    const block = body[index]!;
    if (block.type === "foldStart") {
      const end = body.findIndex((b, i) => i > index && b.type === "foldEnd");
      const last = end < 0 ? body.length : end;
      const lifted: ReactNode[] = [];
      const inner: ReactNode[] = [];
      for (let i = index; i <= Math.min(last, body.length - 1); i += 1) {
        const here = at(i);
        if (here.nodes.length > 0) lifted.push(<Fragment key={`lift-${i}`}>{here.nodes}</Fragment>);
        const child = body[i]!;
        if (i > index && i < last && !here.replaced) inner.push(<BlockView key={i} block={child} context={context} />);
      }
      out.push(
        <Fragment key={index}>
          {lifted}
          <Fold summary={block.summary} id={block.id}>
            {inner}
          </Fold>
        </Fragment>,
      );
      index = last;
      continue;
    }
    if (block.type === "foldEnd") continue;
    const here = at(index);
    out.push(
      <Fragment key={index}>
        {here.nodes}
        {here.replaced ? null : <BlockView block={block} context={context} />}
      </Fragment>,
    );
  }
  return (
    <div className="ci-prose">
      {out}
      {inserts
        .filter((item) => item.at >= body.length)
        .map((item, i) => (
          <Fragment key={`insert-end-${i}`}>{item.node}</Fragment>
        ))}
    </div>
  );
}

function BlockView({ block, context }: { block: Block; context: BlockContext }) {
  switch (block.type) {
    case "heading": {
      const Tag = `h${block.level}` as "h2" | "h3" | "h4";
      return <Tag id={headingId(block)}>{block.text}</Tag>;
    }

    case "paragraph":
      return <p className={block.lead ? "ci-lead" : undefined}>{renderInline(block.text)}</p>;

    case "list":
      return block.ordered ? (
        <ol>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      ) : (
        <ul>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );

    case "quote":
      return (
        <figure className="border-l-2 border-[var(--color-rule-strong)] pl-4">
          <blockquote className="m-0 text-lg italic text-[var(--color-ink-soft)]">
            {renderInline(block.text)}
          </blockquote>
          {block.cite ? (
            <figcaption className="mt-2 text-xs text-[var(--color-muted)]">
              {block.citeUrl ? (
                <a href={block.citeUrl} rel="noopener" target="_blank">
                  {block.cite}
                </a>
              ) : (
                block.cite
              )}
            </figcaption>
          ) : null}
        </figure>
      );

    case "image": {
      const image = context.media.get(block.mediaId);
      if (!image) return null;
      const caption = block.captionOverride ?? image.caption;
      return (
        <figure
          className={
            block.size === "full"
              ? "-mx-[var(--spacing-gutter)] sm:mx-0"
              : block.size === "wide"
                ? "lg:-mr-24"
                : undefined
          }
        >
          <Image
            src={image.url}
            alt={image.alt}
            width={image.width ?? 1600}
            height={image.height ?? 1067}
            sizes="(min-width: 1024px) 42rem, 100vw"
            placeholder={image.blurDataUrl ? "blur" : "empty"}
            blurDataURL={image.blurDataUrl ?? undefined}
            className="rounded-[var(--radius-sm)]"
          />
          {caption || image.credit ? (
            <figcaption className="mt-2 text-xs text-[var(--color-muted)]">
              {caption}
              {image.credit ? (
                <span className="ml-2 text-[var(--color-faint)]">
                  {image.creditUrl ? (
                    <a href={image.creditUrl} rel="noopener nofollow" target="_blank">
                      {image.credit}
                    </a>
                  ) : (
                    image.credit
                  )}
                  {image.license ? ` · ${image.license}` : null}
                </span>
              ) : null}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case "gallery": {
      const images = block.mediaIds
        .map((id) => context.media.get(id))
        .filter((m): m is MediaView => Boolean(m));
      if (images.length === 0) return null;
      return (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((image) => (
            <figure key={image.id} className="m-0">
              <Image
                src={image.url}
                alt={image.alt}
                width={image.width ?? 800}
                height={image.height ?? 600}
                sizes="(min-width: 640px) 14rem, 45vw"
                placeholder={image.blurDataUrl ? "blur" : "empty"}
                blurDataURL={image.blurDataUrl ?? undefined}
                className="aspect-[3/2] rounded-[var(--radius-sm)] object-cover"
              />
            </figure>
          ))}
        </div>
      );
    }

    case "table":
      return (
        <>
        {block.jumpLabel && block.rowIds ? <TableJumpList label={block.jumpLabel} rows={block.rows} ids={block.rowIds} /> : null}
        <div className={block.compact ? "ci-table-wrap ci-table-wrap--grid" : "ci-table-wrap"}>
          {/*
            Explicit ARIA roles are set even though this is a real <table>.
            Below 40rem the CSS restyles the rows as stacked cards, and changing
            `display` on table elements strips their implicit roles - the roles
            put them back, so the structure survives for assistive technology at
            every width. `data-label` carries the column name into the stacked
            layout, where the header row is hidden.
          */}
          <table className={["ci-table", block.tapLinks ? "ci-table--taplinks" : "", block.compact ? "ci-table--grid" : ""].filter(Boolean).join(" ")} role="table">
            {block.caption ? <caption>{block.caption}</caption> : null}
            <thead>
              <tr role="row">
                {block.headers.map((header, i) => (
                  <th key={i} scope="col" role="columnheader">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} role="row" id={block.rowIds?.[i]}>
                  {row.map((cell, j) =>
                    j === 0 ? (
                      <th
                        key={j}
                        scope="row"
                        role="rowheader"
                        className="font-normal"
                        data-label={block.headers[j]}
                      >
                        {renderInline(cell)}
                      </th>
                    ) : (
                      <td key={j} role="cell" data-label={block.headers[j]}>
                        {renderInline(cell)}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {block.note ? (
            <p className="border-t border-[var(--color-rule)] px-3 py-2 text-xs text-[var(--color-muted)]">
              {renderInline(block.note)}
            </p>
          ) : null}
        </div>
        </>
      );

    case "keyFacts":
      return (
        <section className="ci-margin-block" aria-label={block.title ?? undefined}>
          {block.title ? (
            <h2 className="mb-3 font-sans text-base font-semibold">{block.title}</h2>
          ) : null}
          <dl className="ci-facts">
            {block.items.map((item, i) => {
              const source = item.sourceId ? context.sources.get(item.sourceId) : undefined;
              return (
                <div key={i} className="contents">
                  <dt>{item.label}</dt>
                  <dd>
                    {renderInline(item.value)}
                    {source?.url ? (
                      <a
                        href={source.url}
                        rel="noopener"
                        target="_blank"
                        className="ml-1 text-xs text-[var(--color-muted)]"
                      >
                        {source.name}
                      </a>
                    ) : null}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      );

    case "callout":
      return (
        // A note inside the article, not a complementary landmark: axe flags
        // nested <aside> landmarks (landmark-complementary-is-top-level).
        <div role="note" className={`ci-callout ci-callout-${block.tone}`}>
          {block.title ? (
            <p className="mb-1 font-semibold text-[var(--color-ink)]">{block.title}</p>
          ) : null}
          <p>{renderInline(block.text)}</p>
        </div>
      );

    case "steps":
      return (
        <section>
          {block.title ? <h2>{block.title}</h2> : null}
          <ol className="m-0 list-none p-0">
            {block.items.map((step, i) => (
              <li
                key={i}
                className="grid grid-cols-[2rem_1fr] gap-3 border-b border-[var(--color-rule)] py-4 last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className="ci-numeric mt-0.5 text-sm text-[var(--color-contour)]"
                >
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{step.title}</p>
                  {step.text ? (
                    <p className="mt-1 text-[var(--color-ink-soft)]">
                      {renderInline(step.text)}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      );

    case "faq":
      return (
        <section>
          {block.title ? <h2>{block.title}</h2> : null}
          <dl className="m-0">
            {block.items.map((item, i) => (
              <div key={i} id={item.id} className="border-b border-[var(--color-rule)] py-4 last:border-b-0">
                <dt className="font-semibold">{item.question}</dt>
                <dd className="m-0 mt-1 text-[var(--color-ink-soft)]">
                  {renderInline(item.answer)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      );

    case "map":
      return <MapBlock block={block} locale={context.locale} />;

    case "embed":
      return <EmbedBlock block={block} />;

    case "relatedLinks": {
      const t = getMessages(context.locale);
      const items = block.entryIds
        .map((id) => context.related.get(id))
        .filter((e): e is EntrySummary => Boolean(e));
      if (items.length === 0) return null;
      return (
        <nav aria-label={block.title ?? t.meta.relatedContent}>
          <h2 className="font-sans text-base font-semibold">
            {block.title ?? t.meta.relatedContent}
          </h2>
          <ul className="mt-2 list-none p-0">
            {items.map((item) => (
              <li key={item.entryId} className="border-b border-[var(--color-rule)] py-2">
                <Link href={item.href}>{item.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      );
    }

    case "divider":
      return <hr className="my-8" />;

    case "languageLinks": {
      // The same entry in each language, from the translations hreflang
      // lists; the current one is named but not linked. Each label is in the
      // language of the page it opens, as its readers would look for it.
      const translations = context.translations ?? {};
      if (!LOCALES.some((l) => l !== context.locale && translations[l])) return null;
      const shown = LOCALES.filter((l) => l === context.locale || translations[l]);
      return (
        <p className="text-sm text-[var(--color-muted)]">
          {shown.map((l, i) => (
            <span key={l}>
              {i > 0 ? <span aria-hidden="true"> · </span> : null}
              {l === context.locale ? (
                <span lang={HTML_LANG[l]} aria-current="page" className="font-semibold text-[var(--color-ink)]">
                  {LANGUAGE_LINE_LABEL[l]}
                </span>
              ) : (
                <a href={translations[l]} hrefLang={HTML_LANG[l]} lang={HTML_LANG[l]}>
                  {LANGUAGE_LINE_LABEL[l]}
                </a>
              )}
            </span>
          ))}
        </p>
      );
    }

    case "adSlot":
      // Placeholder only. No ad code is loaded anywhere in this build; see
      // docs/ADSENSE_READINESS.md for what has to be true before it is.
      return <div data-ad-placement={block.placement} aria-hidden="true" />;

    case "calculator":
      // Arithmetic only, over rates supplied by the editorial package.
      return <Calculator block={block} locale={context.locale} copy={getMessages(context.locale).calculator} />;

    case "calendar":
      return <CalendarBlock block={block} locale={context.locale} copy={getMessages(context.locale).calendar} />;

    case "conditionsMap":
      // Named areas and measured conditions. The schema has no coordinate
      // field, so this cannot render a picking spot however it is filled in.
      return <ConditionsMap block={block} locale={context.locale} />;

    case "touristTax":
      // Rates come from the repository, never from the block.
      return <TouristTaxCalculator locale={context.locale} copy={getMessages(context.locale).touristTax} />;

    case "transportPasses":
      // Fares come from the repository, never from the block.
      return <TransportPassSelector locale={context.locale} copy={getMessages(context.locale).transportPasses} />;

    case "holidayToday":
      // Server-rendered on purpose: the answer has to be in the HTML. The
      // nightly cron rebuilds it, and every sentence carries its own date.
      return <HolidayToday locale={context.locale} />;

    case "metroTonight":
      // Server-rendered for the same reason; the nightly cron keeps the date.
      return <MetroTonight locale={context.locale} />;

    case "weekendAgenda":
      // Async server component: reads the open-data agenda, cached six hours.
      return <WeekendAgenda locale={context.locale} />;

    case "localHolidays":
      // The full table is server-rendered; the filter only hides rows.
      return <LocalHolidays locale={context.locale} />;

    case "shopsChristmas":
      // Server-rendered table of every municipality; the filter only hides rows.
      return <ShopsChristmas locale={context.locale} />;

    case "shopsToday":
      // Server-rendered for the same reason as holidayToday; the nightly cron keeps the date.
      return <ShopsToday locale={context.locale} />;

    case "shopsSundays":
      // The Sundays answer in the tense of today; the nightly cron keeps the date.
      return (
        <>
          {shopsSundaysBlocks(todayInCatalonia(), context.locale, block.scope).map((inner, index) => (
            <BlockView key={index} block={inner} context={context} />
          ))}
        </>
      );

    case "parkingToday":
      // Server-rendered for the same reason; the nightly cron keeps the date.
      return <ParkingToday locale={context.locale} />;

    case "electionPhased":
      // Normally resolved by the page before rendering; this keeps any other caller correct too.
      return (
        <>
          {resolveElectionPhased([block]).map((inner, index) => (
            <BlockView key={index} block={inner} context={context} />
          ))}
        </>
      );

    case "dateWindow":
      // Same: normally resolved by the page (content/date-window.ts).
      return (
        <>
          {resolveDateWindows([block]).map((inner, index) => (
            <BlockView key={index} block={inner} context={context} />
          ))}
        </>
      );

    case "foldStart":
    case "foldEnd":
      // Grouped by BlockRenderer; a marker on its own draws nothing.
      return null;

    case "railStrikeNext":
      // Server-rendered for the same reason; the nightly cron keeps the date.
      return <RailStrikeNext locale={context.locale} />;

    case "strikeTomorrow":
      // 28 Nov 2026: one line for the day after the render day (batch02/strikes.ts strikeTomorrowLine); nightly cron.
      return <p>{renderInline(strikeTomorrowLine(context.locale, todayInCatalonia()))}</p>;

    case "reservoirLevels":
      // Async server component: the ACA's daily reading, cached three hours.
      return <ReservoirLevels locale={context.locale} />;

    case "schoolCalendar":
      // Dates from the DOGC order; "today" computed in Europe/Madrid.
      return <SchoolCalendar locale={context.locale} />;

    case "clockChange":
      // Computed from the last-Sunday rule; "today" in Europe/Madrid.
      return <ClockChange locale={context.locale} />;

    case "municipalElections":
      // Async server component: Barcelona rendered; other towns fetched on demand.
      return <MunicipalElections locale={context.locale} />;

    case "electionHistory":
      // Async server component: Generalitat election open data, cached a day.
      return <ElectionHistory locale={context.locale} kind={block.kind} />;

    case "livingNativities":
      // Async server component: upcoming pessebres vivents from the open-data agenda.
      return <LivingNativities locale={context.locale} />;
    case "snowDepth":
      // Async server component: Meteocat's validated snow depths, refreshed by the nightly cron.
      return <SnowDepth locale={context.locale} />;

    case "candidateLists":
      // Async server component: the 29N candidate lists, read from the BOE.
      return <CandidateLists locale={context.locale} />;

    case "spainSchoolCalendar":
      // Dates from each community's order (school-spain/regions.ts); "today" in Europe/Madrid.
      return <SpainSchoolCalendar region={block.region} locale={context.locale} />;

    case "contactForm":
      // The only interactive block. It carries no configuration from the
      // database, so where a message goes is decided in server code alone.
      return <ContactForm locale={context.locale} copy={getMessages(context.locale).contactForm} />;

    default:
      return null;
  }
}

/**
 * A static map: an OpenStreetMap iframe is only loaded after the reader asks
 * for it, so a third-party frame never touches the critical path or LCP. Until
 * then the coordinates themselves are shown, which is the useful part anyway.
 */
/**
 * "Go to your community": one link per row of a table that has `rowIds`, in name
 * order, straight to the row (a same-page anchor, no script). Server-rendered;
 * the delegated click listener (AnalyticsClicks) reports `school_region_jump`
 * from `data-ci-placement` and the `#ccaa-` id.
 */
function TableJumpList({ label, rows, ids }: { label: string; rows: string[][]; ids: string[] }) {
  const items = rows
    .map((row, i) => ({ id: ids[i], name: (row[0] ?? "").replace(/^\[([^\]]+)\]\([^)]*\)$/, "$1") }))
    .filter((item): item is { id: string; name: string } => Boolean(item.id && item.name))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  return (
    <nav className="ci-jump" aria-label={label} data-ci-placement="school_jump">
      <p className="ci-jump-title">{label}</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`}>{item.name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MapBlock({
  block,
  locale,
}: {
  block: Extract<Block, { type: "map" }>;
  locale: Locale;
}) {
  const t = getMessages(locale);
  const delta = 0.02 * (20 - block.zoom);
  const bbox = [
    block.longitude - delta,
    block.latitude - delta / 2,
    block.longitude + delta,
    block.latitude + delta / 2,
  ].join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${block.latitude},${block.longitude}`;
  const link = `https://www.openstreetmap.org/?mlat=${block.latitude}&mlon=${block.longitude}#map=${block.zoom}/${block.latitude}/${block.longitude}`;

  return (
    <figure className="m-0">
      <details className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-surface)]">
        <summary className="cursor-pointer px-3 py-2 text-sm">
          {block.title ?? t.common.open}{" "}
          <span className="ci-numeric text-xs text-[var(--color-muted)]">
            {block.latitude.toFixed(5)}, {block.longitude.toFixed(5)}
          </span>
        </summary>
        <iframe
          src={src}
          title={block.title ?? "OpenStreetMap"}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="block aspect-[16/10] w-full border-0"
        />
      </details>
      {/* The embed shows one marker. Several points are listed beneath it as
          real links, which is better than a marker cluster nobody can read on
          a phone — and it works with JavaScript disabled. */}
      {block.points && block.points.length > 0 ? (
        <ul className="ci-map-points">
          {block.points.map((point) => {
            const href =
              point.href ??
              `https://www.openstreetmap.org/?mlat=${point.latitude}&mlon=${point.longitude}` +
                `#map=14/${point.latitude}/${point.longitude}`;
            const external = href.startsWith("http");
            return (
              <li key={`${point.latitude},${point.longitude}`}>
                <a
                  href={href}
                  {...(external ? { rel: "noopener nofollow", target: "_blank" } : {})}
                >
                  {point.label}
                </a>
              </li>
            );
          })}
        </ul>
      ) : null}
      <figcaption className="mt-2 text-xs text-[var(--color-muted)]">
        <a href={link} rel="noopener nofollow" target="_blank">
          OpenStreetMap
        </a>
      </figcaption>
    </figure>
  );
}

/** Allowlisted providers only; the id is validated at save time. */
function EmbedBlock({ block }: { block: Extract<Block, { type: "embed" }> }) {
  const src = embedSrc(block.provider, block.embedId);
  if (!src) return null;
  const ratio =
    block.aspectRatio === "1:1" ? "1/1" : block.aspectRatio === "4:3" ? "4/3" : "16/9";

  return (
    <figure className="m-0">
      <iframe
        src={src}
        title={block.title}
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        className="w-full rounded-[var(--radius-sm)] border-0"
        style={{ aspectRatio: ratio }}
      />
    </figure>
  );
}

function embedSrc(provider: string, id: string): string | null {
  const safeId = encodeURIComponent(id);
  switch (provider) {
    // youtube-nocookie: no tracking cookie until the reader plays the video.
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${safeId}`;
    case "vimeo":
      return `https://player.vimeo.com/video/${safeId}`;
    case "spotify":
      return `https://open.spotify.com/embed/${safeId}`;
    case "openstreetmap":
      return safeHref(`https://www.openstreetmap.org/export/embed.html?bbox=${id}`);
    default:
      return null;
  }
}
