import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import { sourceMethodView, type SourceMethodSpec } from "@/lib/content/source-method";

/**
 * "Font i mètode": official source, rule, date checked, who maintains it and
 * the method, next to a calculator's result or an election table
 * (lib/content/source-method.ts). Server-rendered, no script.
 */
export function SourceMethod({ spec, locale, className = "my-6" }: { spec: SourceMethodSpec; locale: Locale; className?: string }) {
  const v = sourceMethodView(spec, locale);
  const headingId = `${v.id}-heading`;
  const ext = { rel: "noopener", target: "_blank" } as const;
  return (
    <aside id={v.id} aria-labelledby={headingId} className={`${className} rounded-md border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 text-sm`}>
      <p id={headingId} className="!mt-0 font-sans font-semibold">
        {v.heading}
      </p>
      <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-[max-content_1fr]">
        <dt className="font-semibold text-[var(--color-ink-soft)]">{v.sources.label}</dt>
        <dd className="m-0">
          {v.sources.links.map((l, i) => (
            <span key={l.href}>
              {i ? " · " : ""}
              <a href={l.href} {...ext}>
                {l.text}
              </a>
            </span>
          ))}
        </dd>
        {v.rules ? (
          <>
            <dt className="font-semibold text-[var(--color-ink-soft)]">{v.rules.label}</dt>
            <dd className="m-0">
              {v.rules.items.map((r, i) => (
                <span key={r.href}>
                  {i ? " · " : ""}
                  <a href={r.href} {...ext}>
                    {r.text}
                  </a>
                  {r.id || r.published ? <span className="text-[var(--color-muted)]"> ({[r.id, r.published].filter(Boolean).join(", ")})</span> : null}
                </span>
              ))}
            </dd>
          </>
        ) : null}
        {v.checked ? (
          <>
            <dt className="font-semibold text-[var(--color-ink-soft)]">{v.checked.label}</dt>
            <dd className="m-0">
              <time dateTime={v.checked.iso}>{v.checked.text}</time>
            </dd>
          </>
        ) : null}
        <dt className="font-semibold text-[var(--color-ink-soft)]">{v.maintainer.label}</dt>
        <dd className="m-0">
          <Link prefetch={false} href={v.maintainer.href}>
            {v.maintainer.name}
          </Link>
        </dd>
        <dt className="font-semibold text-[var(--color-ink-soft)]">{v.method.label}</dt>
        <dd className="m-0">
          {v.method.text}
          {v.method.simulator ? (
            <>
              {" "}
              {v.method.simulator.lead}{" "}
              <a href={v.method.simulator.link.href} {...ext}>
                {v.method.simulator.link.text}
              </a>
              .
            </>
          ) : null}
        </dd>
      </dl>
      <p className="mt-2 text-xs text-[var(--color-muted)]">
        {v.more.map((l, i) => (
          <span key={l.href}>
            {i ? " · " : ""}
            <Link prefetch={false} href={l.href}>
              {l.text}
            </Link>
          </span>
        ))}
      </p>
    </aside>
  );
}
