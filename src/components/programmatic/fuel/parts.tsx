import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";

import { renderInline } from "@/lib/content/inline";
import { attribution, BOE_ORDER_URL, driverGuides, guidance, sectionTitles, type GuidanceRead } from "@/lib/programmatic/fuel/copy";
import { MUNICIPALITIES } from "@/lib/programmatic/fuel/data";
import type { FuelHubLocale } from "@/lib/programmatic/fuel/paths";

/** Shared pieces of the fuel pages, all server-rendered and price-free. */

/**
 * `ad` (the page's server-rendered ad box) goes between the first and the
 * second section, the one place on the fuel pages with text on both sides:
 * the rest of them are the live price table (a fuel picker and map links),
 * tables with a link per place, and lists of links (28 Nov 2026 audit, invalid-click
 * policy). With fewer than two sections there is no box.
 */
export function Guidance({ locale, read = "open", ad }: { locale: FuelHubLocale; read?: GuidanceRead; ad?: ReactNode }) {
  return (
    <>
      {guidance(locale, read).map((section, i) => (
        <Fragment key={section.title}>
          {i === 1 ? ad : null}
          <section aria-labelledby={`ci-fuel-guide-${i}`}>
            <h2 id={`ci-fuel-guide-${i}`}>{section.title}</h2>
            {section.paragraphs.map((text) => (
              <p key={text}>{renderInline(text)}</p>
            ))}
          </section>
        </Fragment>
      ))}
    </>
  );
}

export function LinkList({ title, links, id }: { title: string; id: string; links: { label: string; href: string; note?: string }[] }) {
  if (links.length === 0) return null;
  return (
    <section className="mt-10" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((l) => (
          <li key={l.href} className="!mt-0">
            <Link href={l.href}>{l.label}</Link>
            {l.note ? <span className="block text-xs text-[var(--color-muted)]">{l.note}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DriverGuides({ locale }: { locale: FuelHubLocale }) {
  const t = sectionTitles(locale);
  return <LinkList title={t.guides} id="ci-fuel-guides" links={driverGuides(locale)} />;
}

export function Sources({ locale }: { locale: FuelHubLocale }) {
  const t = sectionTitles(locale);
  const { prices, comarques } = MUNICIPALITIES.sources;
  const items = [
    { name: prices.name, publisher: prices.publisher, url: prices.url },
    {
      name: { es: "Servicio REST de precios de carburantes (Comunidad Autónoma 09, Cataluña)", ca: "Servei REST de preus de carburants (comunitat autònoma 09, Catalunya)", en: "Fuel price REST service (autonomous community 09, Catalonia)" }[locale],
      publisher: prices.publisher,
      url: prices.api,
    },
    { name: "Geoportal Gasolineras", publisher: prices.publisher, url: "https://geoportalgasolineras.es/geoportal-instalaciones/Inicio" },
    { name: "Orden ITC/2308/2007, de 25 de julio", publisher: "BOE", url: BOE_ORDER_URL },
    { name: comarques.name, publisher: comarques.publisher, url: comarques.url },
  ];
  return (
    <section className="mt-12" aria-labelledby="ci-fuel-sources">
      <h2 id="ci-fuel-sources" className="font-sans text-base font-semibold">
        {t.sources}
      </h2>
      <p className="mt-1 text-sm">{renderInline(attribution(locale, prices.url))}</p>
      <ol className="ci-sources mt-3">
        {items.map((source) => (
          <li key={source.url}>
            <span>
              <a href={source.url} rel="noopener nofollow" target="_blank">
                {source.name}
              </a>
              <span className="text-[var(--color-muted)]"> — {source.publisher}</span>
            </span>
          </li>
        ))}
      </ol>
      <SourcesPolicyLink locale={locale} />
    </section>
  );
}

export function CountTable({
  caption,
  cols,
  rows,
}: {
  caption: string;
  cols: [string, string];
  rows: { label: string; href?: string; count: number }[];
}) {
  return (
    <div className="ci-table-scroll mt-4">
      <table className="ci-local-table">
        <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{cols[0]}</th>
            <th scope="col" className="text-right">
              {cols[1]}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td>{r.href ? <Link href={r.href}>{r.label}</Link> : r.label}</td>
              <td className="text-right tabular-nums">{r.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
