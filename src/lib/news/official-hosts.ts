/**
 * Hosts a news piece may cite as its official source (lot 38A, 3 Dec 2026).
 *
 * The first list is the one tests/source-method.test.ts holds the
 * calculators' "Font i mètode" block to (BOE, ministries, Generalitat, Social
 * Security, INE…). The second adds the public bodies whose publications are
 * the usual news of a Catalan service piece (docs/NEWS_RUNBOOK.md, "Good
 * recurring news"): the city and transport operators, the weather services,
 * the parliaments and the electoral administration, and the EU. Each is the
 * body's own domain; subdomains count (dogc.gencat.cat, rodalies.gencat.cat,
 * meteo.cat's static.meteo.cat).
 *
 * A press site is never official here, even when it quotes the order: the
 * piece must link the text itself.
 */
export const SOURCE_METHOD_HOSTS = [
  "boe.es",
  "gob.es",
  "gencat.cat",
  "seg-social.es",
  "sepe.es",
  "ine.es",
  "bde.es",
  "tesoro.es",
  "imserso.es",
  "dgt.es",
  "juntadeandalucia.es",
  "comunidad.madrid",
  "gva.es",
  "idescat.cat",
  "transparenciacatalunya.cat",
] as const;

export const NEWS_EXTRA_HOSTS = [
  // City councils and councils of Catalonia
  "barcelona.cat",
  "bcn.cat",
  "amb.cat",
  "diba.cat",
  "ddgi.cat",
  "dipta.cat",
  "diputaciolleida.cat",
  "aoc.cat",
  // The Generalitat's press room (notes de premsa), a second domain of the government
  "govern.cat",
  // Transport operators and authorities
  "tmb.cat",
  "atm.cat",
  "fgc.cat",
  // FGC's ski and mountain resorts brand (La Molina, Vallter, Espot, Port Ainé, Boí Taüll, Vall de Núria)
  "pirineu365.cat",
  "renfe.com",
  "adif.es",
  "aena.es",
  "enaire.es",
  "port.barcelona",
  // Weather and civil protection
  "aemet.es",
  "meteo.cat",
  // Parliaments and electoral administration
  "parlament.cat",
  "congreso.es",
  "senado.es",
  "juntaelectoralcentral.es",
  // Regulators and statistics
  "cnmc.es",
  "cnmv.es",
  // Public lotteries (draw results)
  "loteriasyapuestas.es",
  "selae.es",
  "loteriesdecatalunya.cat",
  // European Union
  "europa.eu",
] as const;

/**
 * Official sections of hosts that are otherwise press (4 Dec 2026, worker 46A): only URLs under the path count.
 * 3cat.cat is the public broadcaster's news site (3catinfo stays press), but /tv3/marato/ is La Marató's own
 * site (the telethon's dates, cause and donation channels), which the Marató pieces cite. The host matches with
 * or without "www.", as with the list above; the path is a prefix, with its trailing slash.
 */
export const OFFICIAL_PATHS = [{ host: "3cat.cat", path: "/tv3/marato/" }] as const;

const ALL_HOSTS = [...SOURCE_METHOD_HOSTS, ...NEWS_EXTRA_HOSTS];

const OFFICIAL_HOST = new RegExp(`(^|\\.)(${ALL_HOSTS.map((host) => host.replace(/\./g, "\\.")).join("|")})$`);

/** An https URL on one of the hosts above, or under one of the official paths. */
export function isOfficialSourceUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    if (OFFICIAL_HOST.test(parsed.hostname)) return true;
    const host = parsed.hostname.replace(/^www\./, "");
    return OFFICIAL_PATHS.some((p) => host === p.host && parsed.pathname.startsWith(p.path));
  } catch {
    return false;
  }
}
