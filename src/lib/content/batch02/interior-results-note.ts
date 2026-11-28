/**
 * Interior's press note of 26 Nov 2026 on the 29N results website and app (lamoncloa.gob.es, HTTP 200, read
 * 28 Nov 2026 09:04 UTC): «Desde las 21 horas, tras el cierre de los colegios electorales en Canarias, la página
 * web y la aplicación móvil empezarán a difundir los primeros resultados del escrutinio»; «Avances de
 * participación mostrará los datos disponibles a las 14:00 y a las 18:00 horas». Cited by the how-to-vote
 * (voting.ts) and election-night guides for the start time and turnout times only: the results site it names is
 * the switch in programmatic/elections/results-night.ts and is neither named nor linked from here.
 *
 * Its own module so that the sitemap families which import election-after.ts (shops, Christmas) are not re-dated
 * by a constant they never print.
 */
export const INTERIOR_RESULTS_NOTE = "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/interior/Paginas/2026/261126-app-seguimiento-resultados-electorales.aspx";
