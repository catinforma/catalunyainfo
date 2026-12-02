# Design system: reading column and boxes (lot 33C, 3 Dec 2026)

The tokens live in `src/app/globals.css` (`@theme`). This page says how they are
used, so the next change does not add a fifth kind of box.

## Brief
A reference work about a place, read on a phone (70% of sessions) by someone who
wants one answer fast. Cartographic and calm: survey-map ink on cool paper. The
page should look like a map sheet: one framed title block that answers, notes in
the margin, tables that read like a legend.

## Colour (no new colours; meanings enforced)
| Token | Hex (light / dark) | Only for |
|---|---|---|
| ink | #10202b / #e8edeb | text, headings |
| paper | #f4f6f5 / #0c161c | page ground; notes sit on it with no fill |
| surface | #ffffff / #12212a | the key box, tool cards, tables |
| rule-strong | #b8c2be / #354b55 | the edge of a neutral note, table rows |
| sea | #0a5b6a / #56b6c4 | links, focus, the key box's edge, live status |
| amber | #96650a / #d9a94a | caution only: warnings, stale data |

Moss stays on the verification stamp (and the "yes, it is a holiday" answer);
contour brown on route, elevation and calendar data; WhatsApp green on the
WhatsApp button itself, never on a box edge.

## Type roles
- Display (Fraunces, already loaded): H1-H3 and the one big answer of a date page.
- Body (IBM Plex Sans, already loaded): 17 px / 1.7 in the column, 14 px / 1.55 in notes and tables.
- Small labels: 12.5-14 px, weight 600, **sentence case, no tracking**. No ALL-CAPS
  labels anywhere outside the ad label (AdSense convention, not ours to restyle).
- Scale: the existing 1.2 ratio from 17 px (`--text-*`).

## Layout and rhythm
- One reading column: `--spacing-measure` 38 rem (about 65-70 characters of Plex at
  17 px). Text blocks outside `.ci-prose` (hub lead, callouts, notes) take the same cap.
- Flow gap in the column: 1.15 em between blocks; two notes in a row close up to
  0.75 em so they read as one group.
- Left aligned throughout; nothing centred in the column.

```
 ┌─────────────────────────────┐   level 1: key box
 ▌ The answer, framed          │   surface fill, hairline frame,
 ▌ (one per screen at most)    │   3 px sea edge
 └─────────────────────────────┘
 ▏ A note: shops, official      level 2: note
 ▏ status, next step, WhatsApp  no fill, no frame, 2 px rule edge
 ▏                              (sea edge = live status, amber + wash = caution)
```

## Box system (two levels, mapped onto existing classes)
1. **Key box** (level 1): `.ci-answer`, `.ci-margin-block`, `.ci-today`,
   `.ci-calc`, `.ci-calendar`, `.ci-brief-item`. Framed on surface; the answer
   boxes carry the sea edge (was contour brown on `.ci-answer`/`.ci-margin-block`).
2. **Note** (level 2): every `.ci-callout` (tip, official, plain), `.ci-next-step`,
   `.ci-follow`, `.ci-return`, `.ci-subscribe`. A 2 px left rule, no fill, no frame.
   `.ci-callout-info` keeps a sea rule (live or current status);
   `.ci-callout-warning` is the only note with a fill (amber wash), because a
   warning must stop the eye.

Class names are unchanged, so no component changes.

## Tables
- Under 40 rem, `.ci-table` and `.ci-stack-table` stack each row into a card (already).
- A table that is still wider than its box scrolls inside `.ci-table-scroll` /
  `.ci-table-wrap` and shows a soft shadow on the side that has more (pure CSS,
  `background-attachment: local`), so the reader knows it continues.

## Quality floor
Visible focus everywhere (2 px sea outline), AA contrast on every text pair,
`prefers-reduced-motion` honoured, dark theme by tokens only, no new fonts, no
content inserted after load.

## Review against the brief (frontend-design)
The first draft kept a tinted fill per callout variant (sea, moss, amber, grey).
That is the generic "SaaS card kit" (one rounded tinted box per message), the
state the mobile screenshots showed. Revised: only one framed box per page (the
answer), everything else becomes margin notes with no fill, and colour on an
edge means something (sea = current, amber = caution).
