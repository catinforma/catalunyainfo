/**
 * Search titles and meta descriptions of the election pages once the vote is
 * over (29 Nov 2026, worker 16B; docs/SEO_EXPERIMENTS.md, "29 Nov 2026 — 29N
 * results titles"). From Mon 30 Nov 00:00 Madrid (phase "after", then "over")
 * readers search "resultados elecciones 29N <municipio>", "quién ha ganado en
 * <municipio>" and "cuándo se saben los resultados": the polling-place titles
 * ("dónde votar el 29N") stop matching anything a reader still needs.
 *
 * Two states, and nothing in between:
 *  - **no 29N figures in our data** (the snapshot has no `general2026`, or not
 *    for this town): the title says where to see the results ("dónde ver los
 *    resultados") and keeps 2023; the page answers it on its first screen (the
 *    election-day block links Interior's official results site and dates the
 *    general count; from 8 Dec the 29N slot says the per-town results appear
 *    here with the Ministry's file, with Infoelectoral linked). No figure;
 *  - **the official file is imported** (`npm run elections:29n -- import`,
 *    Interior's final file by municipality): "Resultados elecciones 29N <X>"
 *    with the most-voted candidacy, its share and the turnout, all computed
 *    from that file's counts exactly as the page's 29N table does. A tie names
 *    no winner.
 * Never a figure that is not in the snapshot, never the night's provisional
 * count (there is no licensed feed of it: docs/RESULTS_NIGHT_29N.md, 29 Nov).
 *
 * Before 30 Nov (and on the comarca and hub pages from 8 Dec without data)
 * every function returns exactly what pages.ts returned before, so the earlier
 * phases are untouched. The pages call these with the phase they render in
 * (routes regenerate every 60 s until `scripts/election-layer-end.mjs` runs on
 * 8 Dec), so the switch at 00:00 needs no deploy.
 */

import type { Locale } from "@/lib/i18n/config";
import { INTL_LOCALE } from "@/lib/i18n/config";

import type { ElectionDayPhase } from "./election-day";
import { ELECTION_NIGHT_RESULTS_URL } from "./results-night";
import { caDelPct, caElPct, generalOf } from "./model";
import {
  caInComarca,
  comarcaDescription,
  comarcaTitle,
  DESCRIPTION_LIMIT,
  electionDescription,
  electionTitle,
  hubMeta,
  inCa,
  PAGES_PER_LOCALE,
  placeName,
  TITLE_LIMIT,
  type ComarcaGroup,
  type ComarcaLocale,
} from "./pages";
import { SNAPSHOT } from "./snapshot";
import type { ElectionsSnapshot, Municipality } from "./types";

/** Mon 30 Nov 2026 00:00 Madrid: the start of the "after" phase (election-day.ts) and of these titles. */
export const RESULTS_TITLES_FROM = "2026-11-30T00:00:00+01:00";

/** The vote is over and the night is past: "after" (30 Nov - 7 Dec) and "over" (from 8 Dec). */
export const isResultsPhase = (phase: ElectionDayPhase): boolean => phase === "after" || phase === "over";

const fit = (options: string[], limit: number): string => options.find((text) => text.length <= limit) ?? options[options.length - 1]!;

const one = (locale: Locale) => new Intl.NumberFormat(INTL_LOCALE[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** As the page prints it (model.ts `formats().p`): "38,9 %" in ca/es, "38.9%" in en. */
const pct = (value: number, locale: Locale): string => (locale === "en" ? `${one(locale).format(value)}%` : `${one(locale).format(value)} %`);

/** The town's 29N figures for a snippet, from the imported official file only; null without it. */
export function townFigures(
  m: Municipality,
  locale: Locale,
  snapshot: ElectionsSnapshot = SNAPSHOT,
): { leader: string | null; share: string | null; turnout: string } | null {
  const general = generalOf(m, snapshot);
  if (!general) return null;
  const { leaders, turnout } = general.view;
  const single = leaders.length === 1 ? leaders[0]! : null;
  return { leader: single?.short ?? null, share: single ? pct(single.share, locale) : null, turnout: pct(turnout, locale) };
}

/* -------------------------------------------------------------------------- */
/* Town pages                                                                 */
/* -------------------------------------------------------------------------- */

/** No 29N figures in our data: where to see them, and 2023. Longest first; the last one always fits. */
const PENDING_TITLES: Record<Locale, ((p: string) => string)[]> = {
  ca: [
    (p) => `Eleccions ${p} 29N: on veure els resultats i 2023`,
    (p) => `Eleccions ${p} 29N: on veure resultats i 2023`,
    (p) => `Resultats 29N ${p}: on veure'ls i 2023`,
    (p) => `Resultats 29N ${p}: on veure'ls`,
    (p) => `${p}: resultats 29N i 2023`,
    (p) => `${p}: eleccions 29N`,
  ],
  es: [
    (p) => `Elecciones ${p} 29N: dónde ver los resultados y 2023`,
    (p) => `Elecciones ${p} 29N: dónde ver resultados y 2023`,
    (p) => `Resultados 29N ${p}: dónde verlos y 2023`,
    (p) => `Resultados 29N ${p}: dónde verlos`,
    (p) => `${p}: resultados 29N y 2023`,
    (p) => `${p}: elecciones 29N`,
  ],
  en: [
    (p) => `${p} elections 29 Nov: where to see the results, 2023`,
    (p) => `${p} 29 Nov election: where to see results, 2023`,
    (p) => `${p} 29 Nov results: where to see them, 2023`,
    (p) => `${p} 29 Nov results: where to see them`,
    (p) => `${p}: 29 Nov results and 2023`,
    (p) => `${p}: 29 Nov election`,
  ],
};

function resultsTitles(locale: Locale, p: string, f: NonNullable<ReturnType<typeof townFigures>>): string[] {
  const { leader, share, turnout } = f;
  if (locale === "ca") {
    return [
      ...(leader ? [`Resultats eleccions 29N ${p}: ${leader} ${share}, participació ${turnout}`, `Resultats eleccions 29N ${p}: ${leader} ${share}`, `Resultats eleccions 29N ${p}: guanya ${leader}`] : [`Resultats eleccions 29N ${p}: participació ${turnout}`]),
      `Resultats eleccions 29N ${p}`,
      `Resultats 29N ${p}`,
      `${p}: resultats 29N`,
    ];
  }
  if (locale === "es") {
    return [
      ...(leader ? [`Resultados elecciones 29N ${p}: ${leader} ${share}, participación ${turnout}`, `Resultados elecciones 29N ${p}: ${leader} ${share}`, `Resultados elecciones 29N ${p}: gana ${leader}`] : [`Resultados elecciones 29N ${p}: participación ${turnout}`]),
      `Resultados elecciones 29N ${p}`,
      `Resultados 29N ${p}`,
      `${p}: resultados 29N`,
    ];
  }
  return [
    ...(leader ? [`${p} 29 Nov election results: ${leader} ${share}, turnout ${turnout}`, `${p} 29 Nov election results: ${leader} ${share}`, `${p} 29 Nov results: ${leader} first`] : [`${p} 29 Nov election results: turnout ${turnout}`]),
    `${p} 29 Nov election results`,
    `${p}: 29 Nov results`,
  ];
}

/** The town page's title in `phase`: pages.ts's own before 30 Nov; then pending or with the imported figures. */
export function townTitle(locale: Locale, m: Municipality, phase: ElectionDayPhase, snapshot: ElectionsSnapshot = SNAPSHOT): string {
  if (!isResultsPhase(phase)) return electionTitle(locale, m);
  const place = placeName(m, locale);
  const figures = townFigures(m, locale, snapshot);
  const options = figures ? resultsTitles(locale, place, figures) : PENDING_TITLES[locale].map((build) => build(place));
  return fit(options, TITLE_LIMIT);
}

export function townDescription(locale: Locale, m: Municipality, phase: ElectionDayPhase, snapshot: ElectionsSnapshot = SNAPSHOT): string {
  if (!isResultsPhase(phase)) return electionDescription(locale, m);
  const place = placeName(m, locale);
  const f = townFigures(m, locale, snapshot);
  if (f) {
    if (locale === "ca") {
      const a = inCa(place);
      return fit(
        [
          ...(f.leader
            ? [
                `Resultats oficials de les generals del 29N ${a} (Congrés), del fitxer del Ministeri de l'Interior: ${f.leader}, la candidatura més votada, amb ${caElPct(f.share!)} dels vots vàlids; participació ${caDelPct(f.turnout)}.`,
                `Resultats oficials del 29N ${a} (Congrés, Ministeri de l'Interior): ${f.leader}, la més votada, amb ${caElPct(f.share!)}; participació ${caDelPct(f.turnout)}.`,
              ]
            : []),
          `Resultats oficials de les generals del 29N ${a} (Congrés), del fitxer del Ministeri de l'Interior: vots de cada candidatura i participació ${caDelPct(f.turnout)}.`,
          `Resultats oficials del 29N ${a}: vots de cada candidatura i participació ${caDelPct(f.turnout)}.`,
        ],
        DESCRIPTION_LIMIT,
      );
    }
    if (locale === "es") {
      return fit(
        [
          ...(f.leader
            ? [
                `Resultados oficiales de las generales del 29N en ${place} (Congreso), del fichero del Ministerio del Interior: ${f.leader}, la candidatura más votada, con el ${f.share} de los votos válidos; participación del ${f.turnout}.`,
                `Resultados oficiales del 29N en ${place} (Congreso, Ministerio del Interior): ${f.leader}, la más votada, con el ${f.share}; participación del ${f.turnout}.`,
              ]
            : []),
          `Resultados oficiales de las generales del 29N en ${place} (Congreso), del fichero del Ministerio del Interior: votos de cada candidatura y participación del ${f.turnout}.`,
          `Resultados oficiales del 29N en ${place}: votos de cada candidatura y participación del ${f.turnout}.`,
        ],
        DESCRIPTION_LIMIT,
      );
    }
    return fit(
      [
        ...(f.leader
          ? [
              `Official results of the 29 November general election in ${place} (Congress), from the Interior Ministry's file: ${f.leader} came first with ${f.share} of valid votes; turnout ${f.turnout}.`,
              `Official 29 November results in ${place} (Congress, Interior Ministry): ${f.leader} first with ${f.share}; turnout ${f.turnout}.`,
            ]
          : []),
        `Official results of the 29 November general election in ${place} (Congress), from the Interior Ministry's file: every candidacy's votes and turnout, ${f.turnout}.`,
        `Official 29 November results in ${place}: every candidacy's votes and turnout, ${f.turnout}.`,
      ],
      DESCRIPTION_LIMIT,
    );
  }
  // No figures. "after": the night's provisional count is on Interior's site (the block links it) and the general count is
  // 4-7 Dec. "over": the page's slot says the per-town results appear here with the Ministry's file (and links Infoelectoral).
  const after = phase === "after";
  // The "after" wording names Interior's results site: only while the switch (results-night.ts) is set.
  if (after && !ELECTION_NIGHT_RESULTS_URL) return electionDescription(locale, m);
  if (locale === "ca") {
    const a = inCa(place);
    return fit(
      after
        ? [
            `Resultats del 29N ${a}: l'escrutini provisional és al web oficial del Ministeri de l'Interior; l'oficial, després de l'escrutini general del 4 al 7 de desembre.`,
            `Resultats del 29N ${a}: el provisional, al web del Ministeri de l'Interior; l'oficial, després de l'escrutini general (4-7 de desembre).`,
            `Resultats del 29N ${a}: el provisional, al web del Ministeri de l'Interior; l'oficial, després del 4-7 de desembre.`,
            `Resultats del 29N ${a}: on veure l'escrutini provisional i quan és oficial.`,
          ]
        : [
            `Resultats del 29N ${a}: els oficials per municipi sortiran aquí quan el Ministeri de l'Interior publiqui el seu fitxer. I les municipals 2023, generals i Parlament.`,
            `Resultats del 29N ${a}: els oficials sortiran aquí amb el fitxer del Ministeri de l'Interior. Municipals 2023.`,
            `Resultats del 29N ${a}: on consultar-los i municipals 2023.`,
          ],
      DESCRIPTION_LIMIT,
    );
  }
  if (locale === "es") {
    return fit(
      after
        ? [
            `Resultados del 29N en ${place}: el escrutinio provisional está en la web oficial del Ministerio del Interior; el oficial, tras el escrutinio general del 4 al 7 de diciembre.`,
            `Resultados del 29N en ${place}: el provisional, en la web del Ministerio del Interior; el oficial, tras el escrutinio general (4-7 de diciembre).`,
            `Resultados del 29N en ${place}: el provisional, en la web del Ministerio del Interior; el oficial, tras el 4-7 de diciembre.`,
            `Resultados del 29N en ${place}: dónde ver el escrutinio provisional y cuándo es oficial.`,
          ]
        : [
            `Resultados del 29N en ${place}: los oficiales por municipio saldrán aquí cuando el Ministerio del Interior publique su fichero. Y municipales 2023, generales y Parlament.`,
            `Resultados del 29N en ${place}: los oficiales saldrán aquí con el fichero del Ministerio del Interior. Municipales 2023.`,
            `Resultados del 29N en ${place}: dónde consultarlos y municipales 2023.`,
          ],
      DESCRIPTION_LIMIT,
    );
  }
  return fit(
    after
      ? [
          `29 November results in ${place}: the provisional count is on the Interior Ministry's official site; the official result follows the general count, 4-7 December.`,
          `29 November results in ${place}: provisional count on the Interior Ministry's site; official after the general count, 4-7 December.`,
          `29 November results in ${place}: where to see the provisional count and when it is official.`,
        ]
      : [
          `29 November results in ${place}: the official results by town will appear here once the Interior Ministry publishes its file. And the 2023 local, general and Catalan results.`,
          `29 November results in ${place}: the official ones will appear here with the Interior Ministry's file. And 2023.`,
          `29 November results in ${place}: where to find them, and 2023.`,
        ],
    DESCRIPTION_LIMIT,
  );
}

/* -------------------------------------------------------------------------- */
/* Comarca pages (ca, es): only while the election-day block leads them       */
/* -------------------------------------------------------------------------- */

/**
 * The comarca pages tabulate the 2023 local election and carry no 29N figure
 * even once the file is in; what answers "where are the results" there is the
 * election-day block, which runs to Mon 7 Dec. So: the "where to see them"
 * title in "after" while no file is imported, the 2023 title otherwise.
 */
const comarcaPending = (phase: ElectionDayPhase, snapshot: ElectionsSnapshot) => phase === "after" && !snapshot.general2026 && ELECTION_NIGHT_RESULTS_URL !== null;

export function comarcaMetaTitle(locale: ComarcaLocale, g: ComarcaGroup, phase: ElectionDayPhase, snapshot: ElectionsSnapshot = SNAPSHOT): string {
  if (!comarcaPending(phase, snapshot)) return comarcaTitle(locale, g);
  if (locale === "ca") {
    const a = caInComarca(g.comarca);
    return fit(
      [`Eleccions 29N ${a}: on veure els resultats i 2023`, `Eleccions 29N ${a}: on veure els resultats`, `Resultats 29N ${a}: on veure'ls`, `Eleccions ${g.comarca} 29N i 2023`],
      TITLE_LIMIT,
    );
  }
  return fit(
    [`Elecciones 29N ${g.comarca}: dónde ver los resultados y 2023`, `Elecciones 29N ${g.comarca}: dónde ver los resultados`, `Resultados 29N ${g.comarca}: dónde verlos`, `Elecciones ${g.comarca} 29N y 2023`],
    TITLE_LIMIT,
  );
}

export function comarcaMetaDescription(locale: ComarcaLocale, g: ComarcaGroup, phase: ElectionDayPhase, snapshot: ElectionsSnapshot = SNAPSHOT): string {
  if (!comarcaPending(phase, snapshot)) return comarcaDescription(locale, g);
  const n = g.municipalities.length;
  if (locale === "ca") {
    const a = caInComarca(g.comarca);
    return fit(
      [
        `Resultats del 29N ${a}: l'escrutini provisional, al web oficial del Ministeri de l'Interior; l'oficial, després de l'escrutini general del 4 al 7 de desembre. I les municipals 2023 dels ${n} municipis.`,
        `Resultats del 29N ${a}: el provisional, al web del Ministeri de l'Interior; l'oficial, després de l'escrutini general (4-7 de desembre). Municipals 2023.`,
        `Resultats del 29N ${a}: on veure l'escrutini provisional i quan és oficial.`,
      ],
      DESCRIPTION_LIMIT,
    );
  }
  return fit(
    [
      `Resultados del 29N en la comarca ${g.comarca}: el escrutinio provisional, en la web oficial del Ministerio del Interior; el oficial, tras el escrutinio general del 4 al 7 de diciembre. Municipales 2023 de sus ${n} municipios.`,
      `Resultados del 29N en ${g.comarca}: el provisional, en la web del Ministerio del Interior; el oficial, tras el escrutinio general (4-7 de diciembre). Municipales 2023.`,
      `Resultados del 29N en ${g.comarca}: dónde ver el escrutinio provisional y cuándo es oficial.`,
    ],
    DESCRIPTION_LIMIT,
  );
}

/* -------------------------------------------------------------------------- */
/* Hubs                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The hub prints the results line in every phase (hubCopy), and the block to 7 Dec. Without the file: "where to see
 * the results" in "after" only (from 8 Dec the hub's line no longer points to a results site, so it goes back to its
 * 2023 title). With the file: the 29N results by town, which every town page then shows.
 */
export function hubMetaFor(locale: Locale, phase: ElectionDayPhase, snapshot: ElectionsSnapshot = SNAPSHOT): { title: string; description: string; h1: string } {
  const base = hubMeta(locale);
  if (!isResultsPhase(phase)) return base;
  const n = PAGES_PER_LOCALE[locale];
  if (snapshot.general2026) {
    const title = {
      ca: fit([`Resultats eleccions 29N per municipi: els ${n} de Catalunya`, `Resultats eleccions 29N per municipi a Catalunya`], TITLE_LIMIT),
      es: fit([`Resultados elecciones 29N por municipio: los ${n} de Cataluña`, `Resultados elecciones 29N por municipio en Cataluña`], TITLE_LIMIT),
      en: fit(["Catalonia 29 Nov election results by town: cities and resorts", "Catalonia 29 Nov election results by town"], TITLE_LIMIT),
    }[locale];
    // hubMeta's own description already names the 29N results once the file is in.
    return { ...base, title };
  }
  if (phase !== "after" || !ELECTION_NIGHT_RESULTS_URL) return base;
  const pending = {
    ca: {
      title: fit(["Eleccions 29N a Catalunya: on veure els resultats i 2023", "Eleccions 29N a Catalunya: on veure els resultats"], TITLE_LIMIT),
      description: fit(
        [
          `On veure els resultats del 29N: l'escrutini provisional, al web oficial del Ministeri de l'Interior; l'oficial, després de l'escrutini general del 4 al 7 de desembre. I 2023 als ${n} municipis.`,
          `Resultats del 29N: el provisional, al web del Ministeri de l'Interior; l'oficial, després de l'escrutini general (4-7 de desembre). Municipals 2023.`,
        ],
        DESCRIPTION_LIMIT,
      ),
    },
    es: {
      title: fit(["Elecciones 29N en Cataluña: dónde ver los resultados y 2023", "Elecciones 29N en Cataluña: dónde ver los resultados"], TITLE_LIMIT),
      description: fit(
        [
          `Dónde ver los resultados del 29N: el escrutinio provisional, en la web oficial del Ministerio del Interior; el oficial, tras el escrutinio general del 4 al 7 de diciembre. Y 2023 en ${n} municipios.`,
          `Resultados del 29N: el provisional, en la web del Ministerio del Interior; el oficial, tras el escrutinio general (4-7 de diciembre). Municipales 2023.`,
        ],
        DESCRIPTION_LIMIT,
      ),
    },
    en: {
      title: fit(["Catalonia 29 Nov election: where to see the results, 2023", "Catalonia 29 Nov election: where to see the results"], TITLE_LIMIT),
      description: fit(
        [
          `Where to see the 29 November results: the provisional count is on the Interior Ministry's official site; the official result follows the general count, 4-7 December. And 2023 by town.`,
          `29 November results: provisional count on the Interior Ministry's site; official after the general count, 4-7 December. And 2023 by town.`,
        ],
        DESCRIPTION_LIMIT,
      ),
    },
  }[locale];
  return { ...base, ...pending };
}
