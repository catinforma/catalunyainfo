/**
 * When and where the 29N figures by municipality can come from: the official
 * sources, what each one published as last read, and the dates the head must
 * look again. Read by tests/election-results-titles.test.ts (a dated guard
 * that fails on each check date until this file is updated or the official
 * file is imported). No page prints anything from here.
 *
 * Research of 29 Nov 2026 (worker 16B, ci-fonts; polling day, curl from the
 * server, times UTC; docs/RESULTS_NIGHT_29N.md section 7):
 *
 * 1. PROVISIONAL COUNT, PER MUNICIPALITY: **NO-GO** for an import.
 *    - Interior's note of 26 Nov (La Moncloa, re-read 29 Nov 13:09 UTC, HTTP 200)
 *      describes the results website and app only: «Los datos que se irán
 *      ofreciendo permitirán acceder tanto al total nacional como a su desglose
 *      por comunidades autónomas y provincias»; «Desde las 21 horas [...] la
 *      página web y la aplicación móvil empezarán a difundir los primeros
 *      resultados del escrutinio». No download, no file, no reuse terms.
 *    - The results site (https://resultados.29neleccionesgenerales.es/, HTTP 200,
 *      robots.txt "Disallow:" empty) has a "Descargas" page. Its own
 *      configuration (`/backend-difu/web/getConfig`, version 176, read 13:06
 *      UTC) lists three groups, "Descarga dossier", "Aplicación de consulta"
 *      and "Resultados de mesa", each with "Provisionales" and "Definitivos"
 *      folders (Congreso / Senado for the polling-table results), and
 *      **`links: []` in every group**: nothing to download. The table-results
 *      group carries a "disclaimer" that is placeholder text ("Lorem ipsum
 *      dolor sit amet..."), so **no reuse terms**. The site's legal notice is
 *      Interior's (https://www.interior.gob.es/opencms/es/aviso-legal, linked
 *      from its footer config): HTTP 403 (Cloudflare challenge) to curl and to
 *      WebFetch, not read.
 *    - The site's territory list (`/backend-difu/nomenclator/getNomenclator`,
 *      version 14, one read at 13:12 UTC) holds 8,132 municipalities at level 90 by INE code,
 *      all 947 Catalan ones among them (Sabadell = 08187): the site can show a
 *      town, but showing is not a licence, and its JSON is undocumented.
 *      Never scraped, no figure read from it.
 *    - The media repository ("Dispositivo de recepción de resultados
 *      provisionales", plain-text files with turnout by municipality and the
 *      provisional count) is for media accredited by 28 Oct; we are not.
 *    - Infoelectoral (download area, Aviso legal): HTTP 403 to scripts, not read.
 *    => No official, downloadable, licensed per-municipality provisional file
 *       exists for us. The night count stays link-out (ELECTION_NIGHT_RESULTS_URL).
 *       Re-read the Descargas config after the night (done 1 Dec; next PROVISIONAL_RECHECK_BY):
 *       if "Resultados de mesa / Provisionales" gets files AND a real disclaimer
 *       allowing reuse, it is a new go/no-go for the head (format unknown today).
 *
 * 2. OFFICIAL FINAL FILE BY MUNICIPALITY: Infoelectoral's download area,
 *    02202611_MUNI.zip ("29 de Noviembre de 2026 (Municipio)"), imported with
 *    `npm run elections:29n -- import <zip> --dry-run --preview sabadell`, then
 *    without `--dry-run` (scripts/elections-29n.ts; it refuses anything not
 *    marked "Datos oficiales" = S, not dated 29 Nov 2026, not complete).
 *    The 2023 precedent (vote 23 Jul 2023):
 *      - general count and proclamation: by the 8th day (LOREG 107.2);
 *      - BOE: «Resolución de 30 de agosto de 2023, de la Presidencia de la
 *        Junta Electoral Central, por la que se publica el resumen de los
 *        resultados de las elecciones al Congreso de los Diputados y al Senado
 *        [...] celebradas el 23 de julio de 2023» (BOE-A-2023-18907, 1 Sep 2023,
 *        https://www.boe.es/diario_boe/txt.php?id=BOE-A-2023-18907, read 29 Nov
 *        2026): 40 days after the vote, province level only;
 *      - 02202307_MUNI.zip: data files dated 10 Nov 2023, archive December 2023
 *        (importer crosscheck of 30 Oct 2026): ~4 months after the vote.
 *    So for 29N: general count 4-7 Dec 2026; BOE by about 8 Jan 2027 (art.
 *    108.6, forty days); the per-municipality file most likely in Feb-Apr 2027.
 *    The check dates below follow that schedule.
 */

/** The Ministry's archive name for Congress, November 2026 (nn = 02, aamm = 2611). */
export const FINAL_FILE = "02202611_MUNI.zip";

/** Where it appears (a browser is needed: the site challenges scripts). */
export const FINAL_FILE_AREA = "https://infoelectoral.interior.gob.es/es/elecciones-celebradas/area-de-descargas/";

/** The last day someone looked for it (Madrid date) and what they saw. */
export const FINAL_FILE_CHECKED = "2026-11-29";
export const FINAL_FILE_CHECKED_NOTE = "Polling day: not published (the general count starts 4 Dec); the download area answered 403 to scripts.";

/**
 * When to look again, in order: after the general count, after the BOE publication, then monthly while the file is
 * missing. The guard fails from the first date later than FINAL_FILE_CHECKED that has come, until FINAL_FILE_CHECKED
 * moves to the day of a new read or the file is imported.
 */
export const FINAL_FILE_CHECKS = ["2026-12-09", "2027-01-11", "2027-02-01", "2027-03-01", "2027-04-01", "2027-05-03"] as const;

/**
 * The results site's Descargas config, as last read (UTC).
 *
 * Polling day, 29 Nov 13:06 UTC: groups "dossier", "electron", "resultados", links: [] everywhere, disclaimer Lorem ipsum.
 *
 * 1 Dec 2026, 12:29 UTC (worker 20C; one request to /backend-difu/web/getConfig, plus HEAD on three files):
 *  - "dossier" ("Descarga dossier", folders pro/def): 6 links, all provisional PDFs, one per language
 *    (/downloads/dossier/pro/{es-ES,ca-ES,gl,eu,ca-ES-valencia,en-EN}.pdf); ca-ES.pdf 200 application/pdf,
 *    18,489,570 bytes, last-modified Mon, 30 Nov 2026 03:28:13 GMT. A printed report, not a data file.
 *  - "electron" ("Aplicación de consulta"): 3 links, the provisional results app for Linux, Windows and macOS
 *    (/downloads/electron/pro/29n-provisionales.{AppImage,exe,dmg}; .exe 221,751,088 bytes, 30 Nov 03:39 GMT).
 *  - "resultados" ("Polling station results", folders pro, pro/congreso, pro/senado, def, def/congreso, def/senado):
 *    links: [] (no file), and its disclaimer is still the Lorem ipsum placeholder.
 *  - New top-level "notice", the same in every language: «Los datos que se van a descargar constituyen una información
 *    provisional. Los resultados definitivos serán los que proclamen las Juntas Electorales competentes, una vez
 *    finalizado el escrutinio general.» A provisional-data warning, not reuse terms.
 *  => Still no per-municipality data file and no licence: nothing imported, the night count stays link-out. Next read
 *     after the general count (from 9 Dec, with FINAL_FILE_CHECKS): the "def" folders and the disclaimer.
 */
export const PROVISIONAL_DOWNLOADS_CHECKED = "2026-12-01T12:29:57Z";
export const PROVISIONAL_DOWNLOADS_SEEN = {
  groups: ["dossier", "electron", "resultados"],
  links: { dossier: 6, electron: 3, resultados: 0 },
  disclaimer: "placeholder (Lorem ipsum)",
  notice: "provisional-data warning, no reuse terms",
} as const;
/** Re-read the Descargas config (one request) on or after this Madrid date (after the general count, 4-7 Dec)... */
export const PROVISIONAL_RECHECK_FROM = "2026-12-09";
/** ...and by this one: the guard fails from it until PROVISIONAL_DOWNLOADS_CHECKED is on or after PROVISIONAL_RECHECK_FROM. */
export const PROVISIONAL_RECHECK_BY = "2026-12-09";

/** The next check date that has come and is not covered by the last read, or null. */
export function finalFileCheckDue(today: string, checked: string = FINAL_FILE_CHECKED): string | null {
  return FINAL_FILE_CHECKS.filter((day) => day > checked && day <= today).at(-1) ?? null;
}
