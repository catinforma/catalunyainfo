import type { Block } from "@/lib/content/blocks";
import type { Locale } from "@/lib/i18n/config";
import { HUB_PATHS } from "@/lib/content/school-spain/regions";
import { calcPath } from "@/lib/programmatic/calculators/paths";

/**
 * Editorial batch 02: Barcelona practical, day trips, Ripollès and winter.
 *
 * Same discipline as `features/shared.ts` and for the same reason — every
 * internal link is built from a registry, so a link can only point at a URL
 * this repository actually publishes. Cross-links written by hand across nine
 * articles in three languages is exactly where dead internal links come from.
 *
 * The registry also encodes the cluster structure the package asked for:
 * Barcelona Practical links across itself, the day trips link to each other
 * and to the car-free guide, and the Ripollès hub is the parent of Setcases.
 */

export type B2Key =
  | "transport"
  | "zbe"
  | "parking"
  | "girona"
  | "montserratFree"
  | "ripolles"
  | "setcases"
  | "cerdanya"
  | "snow"
  | "airport"
  | "monuments"
  | "ski"
  | "museums"
  | "cards"
  | "campnou"
  | "hours"
  | "sitges"
  | "tarragona"
  | "voting"
  | "congressResults"
  | "parliamentResults"
  | "figueres"
  | "andorra"
  | "montjuic"
  | "tibidabo"
  | "cruiseport"
  | "portaventura"
  | "zooAquarium"
  | "markets"
  | "barcelonaHub"
  | "clockChange"
  | "nuria"
  | "beaches"
  | "mesa"
  | "municipalResults"
  | "climate"
  | "shops"
  | "electionNight"
  | "touristTax"
  | "workCalendar"
  | "holidayToday"
  | "christmas"
  | "pessebres"
  | "christmasBarcelona"
  | "newYear"
  | "snowNow"
  | "candidates"
  | "calcots"
  | "christmasTraditions"
  // Round 4 (26 Oct 2026): December bridge and La Marató.
  | "decemberBridge"
  | "marato"
  // x10 engines (27 Oct 2026): the evergreen strikes hub.
  | "strikes"
  // 29 Oct 2026: the dedicated page for the 11 November 2026 general strike.
  | "strike11n"
  // 30 Oct 2026: La Grossa de Cap d'Any 2026 (draw and results, 31 Dec).
  | "grossa"
  // 31 Oct 2026: Easter 2027 (holidays, school break, shops, long weekends).
  | "easter2027"
  // 31 Oct 2026: every 2027 bridge and long weekend, computed from the order.
  | "bridges2027"
  // 31 Oct 2026: the Spanish Christmas lottery 2026 (draw and results, 22 Dec).
  | "loteriaNadal"
  // 31 Oct 2026: Barcelona in December, the dated hub for the month.
  | "barcelonaDecember"
  // 31 Oct 2026: the Three Kings parade (Cavalcada de Reis), Barcelona and other towns.
  | "reis"
  // 3 Nov 2026: metro L2 closed between La Pau and Gorg for works (TMB).
  | "l2Closure"
  // 4 Nov 2026: the Christmas lights switch-on, Barcelona and 27 towns.
  | "christmasLights"
  // 4 Nov 2026: one guide per called strike that people search by name,
  // rendered from its entry in strikes.ts (strike-guides.ts).
  | "strikeRenfe"
  | "strikeEducation"
  // 4 Nov 2026: the Gran Recapte food-bank collection (13-14 Nov 2026).
  | "granRecapte"
  // 5 Nov 2026: metro, bus, Rodalies, FGC, tram and NitBus over Christmas,
  // New Year and Reis 2026-27 (christmas-transport.ts).
  | "christmasTransport"
  // 5 Nov 2026: school free days 2026-2027 town by town (is there school on 7 December?).
  | "schoolFreeDays"
  // 5 Nov 2026: the postal vote (29N requests close on 19 Nov).
  | "postalVote"
  // 6 Nov 2026: the December bridge, Christmas and Reyes in every community of Spain.
  | "decemberBridgeSpain"
  // 10 Nov 2026: foreign residents' vote in the local elections of 23 May 2027.
  | "foreignVote"
  // 9 Nov 2026 (ca and en editions, 10 Nov): when the dole and pensions are paid, Spain-wide.
  | "payDates"
  // 9 Nov 2026 (ca and en editions, 10 Nov): shops open in December 2026, community by community.
  | "shopsSpainDecember"
  // 10 Nov 2026: the Spain-wide strikes calendar (strikes-spain.ts), in three languages.
  | "strikesSpain"
  // 13 Nov 2026: the 17 Nov rail strike across Spain (strike-rail-17n.ts).
  | "railStrike17n"
  // 17 Nov 2026: is there a strike on Thursday 19 / Friday 20 November? (strike-days-1920n.ts).
  | "strike19n"
  | "strike20n"
  // 19 Nov 2026: is there a strike on Monday 23 / Thursday 26 November? (strike-days-2326n.ts).
  | "strike23n"
  | "strike26n"
  // 13 Nov 2026: evergreen flagship guides (research_notes/evergreen-demand-nov2026.md).
  // How to register on the padró (padro.ts).
  | "padro"
  // Carnival 2027 in Catalonia: dates, local holidays, schools, the big carnivals (carnival.ts).
  | "carnival"
  // Winter sales 2027 in Catalonia: what the law says, opening Sundays, consumer rights (winter-sales.ts).
  | "winterSales"
  // 25 Nov 2026: Barcelona in January and February 2027, the dated winter hub (barcelona-winter.ts).
  | "barcelonaWinter"
  // The TSI health card: who is entitled, documents, how to apply (tsi.ts).
  | "tsi"
  // NIE, TIE and the EU registration certificate: forms, fee, appointments, offices (nie-tie.ts).
  | "nieTie"
  // 17 Nov 2026: farmers' markets and the Generalitat's Venda de Proximitat label (farmers-markets.ts).
  | "farmersMarkets"
  // 19 Nov 2026: what to do when a relative dies, steps and deadlines, Spain-wide with Catalonia (death-steps.ts).
  | "deathSteps"
  // 21 Nov 2026: income tax (IRPF) brackets 2026, State + Catalonia, for residents and newcomers (income-tax.ts).
  | "incomeTax"
  // 21 Nov 2026: the Beckham law (art. 93 LIRPF): who qualifies, modelo 149, deadlines (beckham-law.ts).
  | "beckhamLaw"
  // 27 Nov 2026: when winter starts (IGN), the shortest day and the winter sky, Spain-wide with Catalonia's capitals (winter-start.ts).
  | "winterStart"
  // 4 Dec 2026 (lot 40A): what changes on 1 January (2027 now), official rows and pending rows (new-year-changes.ts).
  | "newYearChanges";

/** Path after the locale prefix, no leading or trailing slash. */
export const B2_PATHS: Record<B2Key, Record<Locale, string>> = {
  transport: {
    ca: "guies/targetes-transport-barcelona",
    es: "guias/tarjetas-transporte-barcelona",
    en: "guides/barcelona-transport-passes",
  },
  zbe: {
    ca: "guies/zbe-barcelona-vehicles-estrangers",
    es: "guias/zbe-barcelona-vehiculos-extranjeros",
    en: "guides/barcelona-low-emission-zone-foreign-cars",
  },
  parking: {
    ca: "guies/aparcar-barcelona-zona-blava-verda",
    es: "guias/aparcar-barcelona-zona-azul-verde",
    en: "guides/parking-in-barcelona-blue-green-zones",
  },
  girona: {
    ca: "escapades/girona-des-de-barcelona-tren",
    es: "escapadas/girona-desde-barcelona-tren",
    en: "day-trips/girona-from-barcelona-by-train",
  },
  montserratFree: {
    ca: "escapades/montserrat-per-lliure-des-barcelona",
    es: "escapadas/montserrat-por-libre-desde-barcelona",
    en: "day-trips/montserrat-without-a-tour-from-barcelona",
  },
  ripolles: {
    ca: "destinacions/ripolles",
    es: "destinos/ripolles",
    en: "destinations/ripolles",
  },
  setcases: {
    ca: "destinacions/setcases",
    es: "destinos/setcases",
    en: "destinations/setcases",
  },
  cerdanya: {
    ca: "guies/cerdanya-sense-cotxe",
    es: "guias/cerdana-sin-coche",
    en: "guides/cerdanya-without-a-car",
  },
  congressResults: {
    ca: "guies/resultats-eleccions-generals-catalunya",
    es: "guias/resultados-elecciones-generales-cataluna",
    en: "guides/general-election-results-catalonia",
  },
  parliamentResults: {
    ca: "guies/resultats-eleccions-parlament-catalunya",
    es: "guias/resultados-elecciones-parlament-cataluna",
    en: "guides/catalan-parliament-election-results",
  },
  voting: {
    ca: "guies/com-votar-eleccions-catalunya",
    es: "guias/como-votar-elecciones-cataluna",
    en: "guides/how-to-vote-catalonia",
  },
  climate: {
    ca: "guies/temps-barcelona-mes-a-mes",
    es: "guias/tiempo-barcelona-mes-a-mes",
    en: "guides/barcelona-weather-by-month",
  },
  shops: {
    ca: "guies/botigues-obertes-festius-catalunya",
    es: "guias/tiendas-abiertas-festivos-cataluna",
    en: "guides/shops-open-sundays-holidays-catalonia",
  },
  electionNight: {
    ca: "guies/nit-electoral-resultats-escrutini",
    es: "guias/noche-electoral-resultados-escrutinio",
    en: "guides/spain-election-night-results",
  },
  municipalResults: {
    ca: "guies/resultats-eleccions-municipals-catalunya",
    es: "guias/resultados-elecciones-municipales-cataluna",
    en: "guides/local-election-results-catalonia",
  },
  mesa: {
    ca: "guies/membre-mesa-electoral",
    es: "guias/miembro-mesa-electoral",
    en: "guides/polling-station-duty-spain",
  },
  beaches: {
    ca: "guies/platges-barcelona",
    es: "guias/playas-barcelona",
    en: "guides/barcelona-beaches",
  },
  nuria: {
    ca: "escapades/vall-de-nuria-cremallera",
    es: "escapadas/vall-de-nuria-cremallera",
    en: "day-trips/vall-de-nuria-rack-railway",
  },
  clockChange: {
    ca: "guies/canvi-hora-catalunya",
    es: "guias/cambio-hora-espana",
    en: "guides/clock-change-spain",
  },
  barcelonaHub: {
    ca: "guies/barcelona-guia-practica",
    es: "guias/barcelona-guia-practica",
    en: "guides/barcelona-practical-guide",
  },
  zooAquarium: {
    ca: "guies/zoo-aquarium-barcelona",
    es: "guias/zoo-aquarium-barcelona",
    en: "guides/barcelona-zoo-aquarium-tickets",
  },
  markets: {
    ca: "guies/mercat-boqueria-mercats-barcelona",
    es: "guias/mercado-boqueria-mercados-barcelona",
    en: "guides/la-boqueria-barcelona-markets",
  },
  cruiseport: {
    ca: "guies/port-creuers-barcelona-centre",
    es: "guias/puerto-cruceros-barcelona-centro",
    en: "guides/barcelona-cruise-port-to-city-centre",
  },
  portaventura: {
    ca: "escapades/portaventura-des-de-barcelona",
    es: "escapadas/portaventura-desde-barcelona",
    en: "day-trips/portaventura-from-barcelona",
  },
  montjuic: {
    ca: "guies/montjuic-font-magica-teleferic",
    es: "guias/montjuic-fuente-magica-teleferico",
    en: "guides/montjuic-magic-fountain-cable-car",
  },
  tibidabo: {
    ca: "guies/tibidabo-parc-atraccions-com-arribar",
    es: "guias/tibidabo-parque-atracciones-como-llegar",
    en: "guides/tibidabo-amusement-park-how-to-get-there",
  },
  andorra: {
    ca: "escapades/andorra-des-de-barcelona-autobus",
    es: "escapadas/andorra-desde-barcelona-autobus",
    en: "day-trips/andorra-from-barcelona-by-bus",
  },
  figueres: {
    ca: "escapades/figueres-museu-dali-des-de-barcelona",
    es: "escapadas/figueres-museo-dali-desde-barcelona",
    en: "day-trips/figueres-dali-museum-from-barcelona",
  },
  sitges: {
    ca: "escapades/sitges-des-de-barcelona-tren",
    es: "escapadas/sitges-desde-barcelona-tren",
    en: "day-trips/sitges-from-barcelona-by-train",
  },
  tarragona: {
    ca: "escapades/tarragona-des-de-barcelona-tren",
    es: "escapadas/tarragona-desde-barcelona-tren",
    en: "day-trips/tarragona-from-barcelona-by-train",
  },
  hours: {
    ca: "guies/horaris-metro-barcelona",
    es: "guias/horarios-metro-barcelona",
    en: "guides/barcelona-metro-hours",
  },
  campnou: {
    ca: "guies/spotify-camp-nou-museu-visita",
    es: "guias/spotify-camp-nou-museo-visita",
    en: "guides/spotify-camp-nou-tour-museum",
  },
  cards: {
    ca: "guies/barcelona-card-o-hola-barcelona",
    es: "guias/barcelona-card-o-hola-barcelona",
    en: "guides/barcelona-card-vs-hola-barcelona",
  },
  museums: {
    ca: "guies/museus-gratis-barcelona",
    es: "guias/museos-gratis-barcelona",
    en: "guides/free-museums-barcelona",
  },
  ski: {
    ca: "guies/estacions-esqui-catalunya",
    es: "guias/estaciones-esqui-cataluna",
    en: "guides/ski-resorts-catalonia",
  },
  monuments: {
    ca: "guies/entrades-sagrada-familia-park-guell-casa-batllo",
    es: "guias/entradas-sagrada-familia-park-guell-casa-batllo",
    en: "guides/sagrada-familia-park-guell-casa-batllo-tickets",
  },
  christmas: {
    ca: "tradicions/mercats-de-nadal-catalunya",
    es: "tradiciones/mercados-navidad-cataluna",
    en: "traditions/christmas-markets-catalonia",
  },
  christmasBarcelona: {
    ca: "guies/nadal-a-barcelona",
    es: "guias/navidad-en-barcelona",
    en: "guides/christmas-in-barcelona",
  },
  newYear: {
    ca: "guies/cap-d-any-barcelona",
    es: "guias/nochevieja-barcelona",
    en: "guides/new-years-eve-barcelona",
  },
  workCalendar: {
    ca: "guies/calendari-laboral-catalunya",
    es: "guias/calendario-laboral-cataluna",
    en: "guides/catalonia-public-holidays",
  },
  holidayToday: {
    ca: "guies/es-festiu-avui-catalunya",
    es: "guias/es-festivo-hoy-cataluna",
    en: "guides/is-today-a-holiday-in-catalonia",
  },
  touristTax: {
    ca: "guies/taxa-turistica-barcelona-catalunya",
    es: "guias/tasa-turistica-barcelona-cataluna",
    en: "guides/barcelona-catalonia-tourist-tax",
  },
  airport: {
    ca: "guies/aeroport-barcelona-centre",
    es: "guias/aeropuerto-barcelona-centro",
    en: "guides/barcelona-airport-to-city-centre",
  },
  snow: {
    ca: "guies/on-veure-neu-catalunya-sense-esquiar",
    es: "guias/donde-ver-nieve-cataluna-sin-esquiar",
    en: "guides/where-to-see-snow-catalonia-without-skiing",
  },
  pessebres: {
    ca: "tradicions/pessebres-vivents-catalunya",
    es: "tradiciones/belenes-vivientes-cataluna",
    en: "traditions/living-nativity-scenes-catalonia",
  },
  snowNow: {
    ca: "guies/neu-pirineu-avui",
    es: "guias/nieve-pirineo-hoy",
    en: "guides/snow-pyrenees-today",
  },
  candidates: {
    ca: "guies/candidats-eleccions-generals-catalunya",
    es: "guias/candidatos-elecciones-generales-cataluna",
    en: "guides/spain-general-election-candidates-catalonia",
  },
  calcots: {
    ca: "tradicions/calcotada-valls-temporada-calcots",
    es: "tradiciones/calcotada-valls-temporada-calcots",
    en: "traditions/calcotada-valls-calcot-season",
  },
  christmasTraditions: {
    ca: "tradicions/tradicions-de-nadal-catalunya",
    es: "tradiciones/tradiciones-navidad-cataluna",
    en: "traditions/catalan-christmas-traditions",
  },
  decemberBridge: {
    ca: "guies/pont-desembre-catalunya",
    es: "guias/puente-diciembre-cataluna",
    en: "guides/december-long-weekend-catalonia",
  },
  marato: {
    ca: "guies/la-marato-tv3-3cat",
    es: "guias/la-marato-tv3-3cat",
    en: "guides/la-marato-tv3-telethon",
  },
  strikes: {
    ca: "guies/vaga-avui-catalunya",
    es: "guias/huelga-hoy-cataluna",
    en: "guides/strike-barcelona-catalonia-today",
  },
  strike11n: {
    ca: "guies/vaga-general-11-novembre",
    es: "guias/huelga-general-11-noviembre",
    en: "guides/general-strike-11-november-spain",
  },
  grossa: {
    ca: "guies/la-grossa-cap-d-any",
    es: "guias/la-grossa-fin-de-ano",
    en: "guides/la-grossa-new-years-eve-lottery",
  },
  // Dated on purpose: the page is about Easter 2027 and is indexed months
  // before the January-March searches for it.
  easter2027: {
    ca: "guies/setmana-santa-2027-catalunya",
    es: "guias/semana-santa-2027-cataluna",
    en: "guides/easter-2027-catalonia",
  },
  // Year in the path on purpose: "ponts 2027" is the search, and the 2028
  // bridges will be a page of their own.
  bridges2027: {
    ca: "guies/ponts-2027-catalunya",
    es: "guias/puentes-2027-cataluna",
    en: "guides/long-weekends-2027-catalonia",
  },
  loteriaNadal: {
    ca: "guies/loteria-de-nadal",
    es: "guias/loteria-de-navidad",
    en: "guides/spanish-christmas-lottery",
  },
  // No year in the path: the same URLs serve every December.
  barcelonaDecember: {
    ca: "guies/barcelona-al-desembre",
    es: "guias/barcelona-en-diciembre",
    en: "guides/barcelona-in-december",
  },
  // No year in the path: the same URLs serve every January.
  reis: {
    ca: "guies/cavalcada-de-reis-barcelona",
    es: "guias/cabalgata-de-reyes-barcelona",
    en: "guides/three-kings-parade-barcelona",
  },
  // No year in the path: the same URLs record the closure once it is over
  // and serve the next L2 closure on that stretch, if TMB announces one.
  l2Closure: {
    ca: "guies/l2-metro-tall-la-pau-gorg",
    es: "guias/l2-metro-cortada-la-pau-gorg",
    en: "guides/barcelona-metro-l2-closure",
  },
  // No year in the path: the same URLs serve every November.
  christmasLights: {
    ca: "guies/encesa-llums-nadal-barcelona",
    es: "guias/encendido-luces-navidad-barcelona",
    en: "guides/barcelona-christmas-lights",
  },
  // No day in the path: the days live in strikes.ts and may change (a day
  // called off, another added); the month is in the searched words
  // ("huelga rodalies noviembre", "vaga educacio novembre").
  strikeRenfe: {
    ca: "guies/vaga-renfe-rodalies-novembre",
    es: "guias/huelga-renfe-rodalies-noviembre",
    en: "guides/renfe-rodalies-strike-november",
  },
  strikeEducation: {
    ca: "guies/vaga-educacio-novembre",
    es: "guias/huelga-educacion-noviembre",
    en: "guides/catalonia-teachers-strike-november",
  },
  // No month in the path: one evergreen URL per language, re-dated in place.
  strikesSpain: {
    ca: "guies/vagues-espanya",
    es: "guias/huelgas-espana",
    en: "guides/strikes-spain",
  },
  // One strike, one date: the day is in the searched words ("huelga trenes 17 noviembre").
  railStrike17n: {
    ca: "guies/vaga-trens-17-novembre",
    es: "guias/huelga-trenes-17-noviembre",
    en: "guides/spain-rail-strike-17-november",
  },
  // One day, one page: the date is the searched words ("huelga 19 noviembre", "huelga 20 noviembre 2026").
  strike19n: {
    ca: "guies/vaga-19-novembre",
    es: "guias/huelga-19-noviembre",
    en: "guides/spain-strike-19-november",
  },
  strike20n: {
    ca: "guies/vaga-20-novembre",
    es: "guias/huelga-20-noviembre",
    en: "guides/spain-strike-20-november",
  },
  // 19 Nov 2026: the next two strike days ("huelga 23 noviembre 2026", "huelga 26 noviembre 2026").
  strike23n: {
    ca: "guies/vaga-23-novembre",
    es: "guias/huelga-23-noviembre",
    en: "guides/spain-strike-23-november",
  },
  strike26n: {
    ca: "guies/vaga-26-novembre",
    es: "guias/huelga-26-noviembre",
    en: "guides/spain-strike-26-november",
  },
  // No year in the path: the campaign comes back every November.
  granRecapte: {
    ca: "guies/gran-recapte-aliments",
    es: "guias/gran-recapte-alimentos",
    en: "guides/gran-recapte-food-drive-catalonia",
  },
  // No year in the path: the same URLs serve every Christmas.
  christmasTransport: {
    ca: "guies/transport-nadal-cap-d-any-barcelona",
    es: "guias/transporte-navidad-nochevieja-barcelona",
    en: "guides/barcelona-public-transport-christmas-new-year",
  },
  // No year in the path: the next course's days go on the same URLs.
  schoolFreeDays: {
    ca: "guies/dies-lliure-disposicio-escoles",
    es: "guias/dias-libre-disposicion-colegios",
    en: "guides/catalonia-school-free-days",
  },
  // No year or election in the path: the next election reuses it.
  postalVote: {
    ca: "guies/vot-per-correu",
    es: "guias/voto-por-correo",
    en: "guides/postal-vote-spain",
  },
  // No year in the path: the Catalan sibling (decemberBridge) has none, and
  // December 2027's bridge goes on the same URLs (a test fails after
  // 9 Jan 2027 until the page is rewritten or retired).
  decemberBridgeSpain: {
    ca: "guies/pont-desembre-espanya",
    es: "guias/puente-diciembre-espana",
    en: "guides/december-holidays-spain",
  },
  // No year in the path: the next local elections (2031) reuse it.
  foreignVote: {
    ca: "guies/vot-estrangers-eleccions-municipals",
    es: "guias/voto-extranjeros-elecciones-municipales",
    en: "guides/can-foreigners-vote-spain-local-elections",
  },
  // No year in the path: the calendar rolls forward on the same URLs.
  payDates: {
    ca: "guies/quan-es-cobra-atur-pensio",
    es: "guias/cuando-se-cobra-paro-pension",
    en: "guides/unemployment-benefit-pension-payment-dates-spain",
  },
  // No year in the path: next December's calendar goes on the same URLs.
  shopsSpainDecember: {
    ca: "guies/botigues-obertes-desembre-espanya",
    es: "guias/tiendas-abiertas-diciembre-espana",
    en: "guides/shops-open-december-spain",
  },
  // Evergreen: no year in the path.
  padro: {
    ca: "guies/empadronament-padro-barcelona-catalunya",
    es: "guias/empadronarse-padron-barcelona-cataluna",
    en: "guides/padron-registration-barcelona-catalonia",
  },
  // No year in the path: next year's Carnival rolls onto the same URLs.
  carnival: {
    ca: "tradicions/carnaval-catalunya",
    es: "tradiciones/carnaval-cataluna",
    en: "traditions/carnival-catalonia",
  },
  // No year in the path: next winter's sales roll onto the same URLs.
  winterSales: {
    ca: "guies/rebaixes-hivern-catalunya",
    es: "guias/rebajas-invierno-cataluna",
    en: "guides/winter-sales-barcelona-catalonia",
  },
  // No year in the path: next winter rolls onto the same URLs.
  barcelonaWinter: {
    ca: "guies/barcelona-gener-febrer",
    es: "guias/barcelona-enero-febrero",
    en: "guides/barcelona-in-january-february",
  },
  // No year in the path: next winter's IGN dates roll onto the same URLs.
  // No year in the path: the page rolls to the next 1 January.
  newYearChanges: {
    ca: "guies/que-canvia-1-gener-catalunya",
    es: "guias/que-cambia-1-enero-cataluna",
    en: "guides/what-changes-1-january-spain-catalonia",
  },
  winterStart: {
    ca: "guies/quan-comenca-l-hivern",
    es: "guias/cuando-empieza-el-invierno",
    en: "guides/when-does-winter-start-spain",
  },
  // Evergreen: no year in the path.
  tsi: {
    ca: "guies/targeta-sanitaria-tsi-catalunya",
    es: "guias/tarjeta-sanitaria-tsi-cataluna",
    en: "guides/health-card-tsi-catalonia",
  },
  // Evergreen: no year in the path.
  nieTie: {
    ca: "guies/nie-tie-barcelona-catalunya",
    es: "guias/nie-tie-barcelona-cataluna",
    en: "guides/nie-tie-barcelona-catalonia",
  },
  // Evergreen: no year in the path.
  farmersMarkets: {
    ca: "guies/mercats-de-pages-venda-proximitat",
    es: "guias/mercados-payeses-venta-proximidad-cataluna",
    en: "guides/farmers-markets-catalonia",
  },
  // Evergreen: no year in the path.
  deathSteps: {
    ca: "guies/que-cal-fer-quan-mor-un-familiar",
    es: "guias/que-hacer-cuando-fallece-un-familiar",
    en: "guides/what-to-do-when-someone-dies-spain",
  },
  // Evergreen: no year in the path (the year's scales move inside the page).
  incomeTax: {
    ca: "guies/trams-irpf-catalunya",
    es: "guias/tramos-irpf-cataluna",
    en: "guides/income-tax-spain-catalonia",
  },
  // Evergreen: no year in the path.
  beckhamLaw: {
    ca: "guies/llei-beckham-regim-impatriats",
    es: "guias/ley-beckham-regimen-impatriados",
    en: "guides/beckham-law-spain",
  },
};

/**
 * 28 Nov 2026: the strike event pages merged into their permanent hub (one URL
 * per recurring topic; docs/SEO_EXPERIMENTS.md). Each path answers with a
 * permanent redirect to the hub of its language (migration/redirects.csv), and
 * the hub carries the strike in its past-strikes section (`PAST_STRIKES_ID`).
 * The keys stay in `B2_PATHS` (the redirect sources), but nothing links them:
 * `b2href` sends a link to the hub instead (its root, where the redirect goes:
 * internal links end in a slash, and the hub answers "today" first).
 */
export const MERGED_INTO: Partial<Record<B2Key, "strikes" | "strikesSpain">> = {
  strikeEducation: "strikes",
  strike26n: "strikes",
  strike11n: "strikesSpain",
  railStrike17n: "strikesSpain",
  strike19n: "strikesSpain",
  strike20n: "strikesSpain",
  strike23n: "strikesSpain",
};

/** The id of the past-strikes section on both strike hubs ("Vagues anteriors"). */
export const PAST_STRIKES_ID: Record<Locale, string> = { ca: "vagues-anteriors", es: "huelgas-anteriores", en: "past-strikes" };

/** Whether this key's page has been merged into a hub (it is no longer published or linked). */
export function isMergedB2(key: B2Key): boolean {
  return MERGED_INTO[key] !== undefined;
}

export function b2href(key: B2Key, locale: Locale): string {
  const hub = MERGED_INTO[key];
  if (hub) return `/${locale}/${B2_PATHS[hub][locale]}/`;
  return `/${locale}/${B2_PATHS[key][locale]}/`;
}

export function b2link(key: B2Key, locale: Locale, label: string): string {
  return `[${label}](${b2href(key, locale)})`;
}

/**
 * "En català · En castellano · In English": the same article in the three
 * languages, as a visible line near the top of the page (a `languageLinks`
 * block, drawn by the renderer from the entry's published translations).
 *
 * Search Console, 21 Oct-3 Nov 2026: the Catalan queries "vaga 11 novembre"
 * and "vaga general 11 novembre" landed on the Spanish 11N page about twice as
 * often as on the Catalan one (341 and 259 impressions against 180 and 118),
 * all at position 9-10, because hreflang follows the reader's interface
 * language and many Catalan speakers use Google in Spanish. The header
 * switcher is easy to miss; this line is not.
 *
 * Reviewed from the unreviewed WIP of 2 Nov (b9bd695), which returned a
 * Markdown paragraph of links. A block instead, because: the links cross
 * languages, which the content tests forbid in body text (a reader of one
 * edition is never sent to another by a prose link); each label must carry
 * its own `lang` and each link its `hreflang`, which Markdown cannot say; and
 * the hrefs come from the translations actually published (the ones hreflang
 * lists), so the line cannot point at an edition that does not exist.
 */
export function languageLinks(): Block {
  return { type: "languageLinks" } as Block;
}

/** Titles for the related rail at the foot of each article. */
export const B2_TITLES: Record<B2Key, Record<Locale, string>> = {
  transport: {
    ca: "Quina targeta de transport et convé a Barcelona",
    es: "Qué tarjeta de transporte te conviene en Barcelona",
    en: "Which Barcelona transport pass to buy",
  },
  zbe: {
    ca: "ZBE de Barcelona amb vehicle estranger",
    es: "ZBE de Barcelona con coche extranjero",
    en: "Barcelona low-emission zone for foreign cars",
  },
  parking: {
    ca: "Aparcar a Barcelona: zona blava i zona verda",
    es: "Aparcar en Barcelona: zona azul y zona verde",
    en: "Parking in Barcelona: blue and green zones",
  },
  // 21 Nov 2026: day-trip rail labels in the searched words (horaris AVE, cremallera o Aeri, preu Museu Dalí).
  girona: {
    ca: "Tren de Barcelona a Girona: horaris de l'AVE i l'R11",
    es: "Tren de Barcelona a Girona: horarios del AVE y el R11",
    en: "Barcelona to Girona by train: AVE and R11 times",
  },
  montserratFree: {
    ca: "Cremallera o Aeri de Montserrat: horaris i preus",
    es: "Cremallera o teleférico de Montserrat: horarios y precios",
    en: "Montserrat cable car or rack railway: times and fares",
  },
  ripolles: {
    ca: "El Ripollès: què veure a la comarca",
    es: "El Ripollès: qué ver en la comarca",
    en: "Ripollès travel guide",
  },
  setcases: {
    ca: "Setcases: què veure en un dia",
    es: "Setcases: qué ver en un día",
    en: "Setcases: what to see in a day",
  },
  cerdanya: {
    ca: "Cerdanya sense cotxe",
    es: "Cerdanya sin coche",
    en: "Cerdanya without a car",
  },
  congressResults: {
    ca: "Resultats de les eleccions generals a Catalunya",
    es: "Resultados de las elecciones generales en Cataluña",
    en: "General election results in Catalonia",
  },
  parliamentResults: {
    ca: "Resultats de les eleccions al Parlament",
    es: "Resultados de las elecciones al Parlament",
    en: "Catalan Parliament election results",
  },
  voting: {
    ca: "Com votar a Catalunya",
    es: "Cómo votar en Cataluña",
    en: "How to vote in Catalonia",
  },
  climate: {
    ca: "El temps a Barcelona mes a mes",
    es: "El tiempo en Barcelona mes a mes",
    en: "Barcelona weather by month",
  },
  shops: {
    ca: "Botigues obertes en diumenges i festius",
    es: "Tiendas abiertas en domingos y festivos",
    en: "Shops open on Sundays and holidays",
  },
  electionNight: {
    ca: "Nit electoral: hora dels resultats i escrutini",
    es: "Noche electoral: hora de los resultados y escrutinio",
    en: "Election night: results times and the count",
  },
  municipalResults: {
    ca: "Resultats de les eleccions municipals",
    es: "Resultados de las elecciones municipales",
    en: "Local election results in Catalonia",
  },
  // es, 6 Nov 2026: the guide went national ("mesa electoral 29N", pay,
  // excuses); the anchor on the 947 town pages and the rails says so too.
  mesa: {
    ca: "Membre de mesa electoral: què fer",
    es: "Mesa electoral 29N: cuánto se cobra, excusas y plazos",
    en: "Polling-station duty in Spain",
  },
  beaches: {
    ca: "Platges de Barcelona",
    es: "Playas de Barcelona",
    en: "Barcelona beaches",
  },
  nuria: {
    ca: "Vall de Núria: el cremallera i com arribar-hi",
    es: "Vall de Núria: el cremallera y cómo llegar",
    en: "Vall de Núria by rack railway",
  },
  clockChange: {
    ca: "Canvi d'hora: quan és el pròxim",
    es: "Cambio de hora: cuándo es el próximo",
    en: "Clock change in Spain",
  },
  barcelonaHub: {
    ca: "Barcelona: guia pràctica",
    es: "Barcelona: guía práctica",
    en: "Barcelona practical guide",
  },
  zooAquarium: {
    ca: "Zoo i Aquàrium de Barcelona",
    es: "Zoo y Aquarium de Barcelona",
    en: "Barcelona Zoo and Aquarium",
  },
  markets: {
    ca: "La Boqueria i els mercats de Barcelona",
    es: "La Boqueria y los mercados de Barcelona",
    en: "La Boqueria and Barcelona's markets",
  },
  cruiseport: {
    ca: "Del port de creuers al centre de Barcelona",
    es: "Del puerto de cruceros al centro de Barcelona",
    en: "Barcelona cruise port to the city centre",
  },
  portaventura: {
    ca: "PortAventura des de Barcelona",
    es: "PortAventura desde Barcelona",
    en: "PortAventura from Barcelona",
  },
  montjuic: {
    ca: "Montjuïc: Font Màgica, telefèric i castell",
    es: "Montjuïc: Fuente Mágica, teleférico y castillo",
    en: "Montjuïc: Magic Fountain, cable car and castle",
  },
  tibidabo: {
    ca: "Tibidabo: parc d'atraccions i com arribar-hi",
    es: "Tibidabo: parque de atracciones y cómo llegar",
    en: "Tibidabo: amusement park and how to get there",
  },
  andorra: {
    ca: "Autobús de Barcelona a Andorra: horaris i preus",
    es: "Autobús de Barcelona a Andorra: horarios y precios",
    en: "Barcelona to Andorra bus: timetable and fares",
  },
  figueres: {
    ca: "Museu Dalí de Figueres des de Barcelona: tren i preu",
    es: "Museo Dalí de Figueres desde Barcelona: tren y precio",
    en: "Barcelona to the Dalí Museum in Figueres by train",
  },
  sitges: {
    ca: "Sitges des de Barcelona en tren",
    es: "Sitges desde Barcelona en tren",
    en: "Sitges from Barcelona by train",
  },
  tarragona: {
    ca: "Tarragona des de Barcelona en tren",
    es: "Tarragona desde Barcelona en tren",
    en: "Tarragona from Barcelona by train",
  },
  hours: {
    ca: "Horari del metro de Barcelona i NitBus",
    es: "Horario del metro de Barcelona y NitBus",
    en: "Barcelona metro hours and night buses",
  },
  campnou: {
    ca: "Spotify Camp Nou: museu, entrades i com arribar-hi",
    es: "Spotify Camp Nou: museo, entradas y cómo llegar",
    en: "Spotify Camp Nou: tour, tickets and getting there",
  },
  cards: {
    ca: "Barcelona Card o Hola Barcelona",
    es: "Barcelona Card o Hola Barcelona",
    en: "Barcelona Card or Hola Barcelona",
  },
  museums: {
    ca: "Museus gratis a Barcelona",
    es: "Museos gratis en Barcelona",
    en: "Free museums in Barcelona",
  },
  ski: {
    ca: "Estacions d'esquí de Catalunya",
    es: "Estaciones de esquí de Cataluña",
    en: "Ski resorts in Catalonia",
  },
  monuments: {
    ca: "Entrades de la Sagrada Família, el Park Güell i la Casa Batlló",
    es: "Entradas de la Sagrada Familia, el Park Güell y la Casa Batlló",
    en: "Sagrada Família, Park Güell and Casa Batlló tickets",
  },
  christmas: {
    ca: "Mercats i fires de Nadal a Catalunya",
    es: "Mercados y ferias de Navidad en Cataluña",
    en: "Christmas markets in Catalonia",
  },
  // 30 Oct 2026 (seasonal top-3 push): this, decemberBridge and marato read
  // in the searchers' words; the EN bridge label no longer implies 6 and 7
  // December are holidays.
  christmasBarcelona: {
    ca: "Encesa de llums de Nadal a Barcelona i què obre",
    es: "Encendido de luces de Navidad en Barcelona y qué abre",
    en: "Barcelona Christmas lights switch-on and what's open",
  },
  newYear: {
    ca: "Cap d'Any a Barcelona: la festa de Montjuïc i el metro",
    es: "Nochevieja en Barcelona: la fiesta de Montjuïc y el metro",
    en: "New Year's Eve in Barcelona: the Montjuïc show and the metro",
  },
  workCalendar: {
    ca: "Calendari laboral 2027 a Catalunya: festius i ponts",
    es: "Calendario laboral 2027 en Cataluña: festivos y puentes",
    en: "Catalonia public holidays 2027",
  },
  holidayToday: {
    ca: "És festiu avui a Catalunya?",
    es: "¿Es festivo hoy en Cataluña?",
    en: "Is today a public holiday in Catalonia?",
  },
  touristTax: {
    ca: "Taxa turística a Barcelona i Catalunya: quant es paga",
    es: "Tasa turística en Barcelona y Cataluña: cuánto se paga",
    en: "Tourist tax in Barcelona and Catalonia: what you pay",
  },
  airport: {
    ca: "De l'aeroport al centre de Barcelona",
    es: "Del aeropuerto al centro de Barcelona",
    en: "Barcelona airport to the city centre",
  },
  snow: {
    ca: "On veure neu sense esquiar",
    es: "Dónde ver nieve sin esquiar",
    en: "Where to see snow without skiing",
  },
  pessebres: {
    ca: "Pessebres vivents a Catalunya: calendari",
    es: "Belenes vivientes en Cataluña: calendario",
    en: "Living nativity scenes in Catalonia",
  },
  snowNow: {
    ca: "Hi ha neu al Pirineu avui?",
    es: "¿Hay nieve en el Pirineo hoy?",
    en: "Is there snow in the Pyrenees today?",
  },
  candidates: {
    ca: "Candidats a les eleccions generals a Catalunya",
    es: "Candidatos a las elecciones generales en Cataluña",
    en: "General election candidates in Catalonia",
  },
  calcots: {
    ca: "Calçots i Calçotada de Valls 2027: temporada i data",
    es: "Calçots y Calçotada de Valls 2027: temporada y fecha",
    en: "Calçot season and the Valls Calçotada 2027",
  },
  christmasTraditions: {
    ca: "Tradicions de Nadal a Catalunya: tió, caganer i Sant Esteve",
    es: "Tradiciones de Navidad en Cataluña: tió, caganer y Sant Esteve",
    en: "Catalan Christmas traditions: tió, caganer and Sant Esteve",
  },
  decemberBridge: {
    // 20 Nov 2026: "en Cataluña" in the anchor. "festivos puente diciembre" split
    // between this page (9.3) and the Spain-wide one (10.6); generic anchors told
    // Google this page answered for all of Spain.
    ca: "Pont de desembre 2026 a Catalunya: quins dies són festius",
    es: "Puente de diciembre 2026 en Cataluña: qué días son festivos",
    en: "December 2026 public holidays in Catalonia: 8, 25 and 26 Dec",
  },
  marato: {
    ca: "La Marató de TV3 2026: 13 de desembre i com col·laborar",
    es: "La Marató de TV3 2026: 13 de diciembre y cómo colaborar",
    en: "La Marató 2026: TV3 telethon on 13 December",
  },
  strikes: {
    ca: "Vaga avui a Catalunya: què funciona",
    es: "Huelga hoy en Cataluña: qué funciona",
    en: "Strike in Barcelona and Catalonia today: what runs",
  },
  strike11n: {
    ca: "Vaga general de l'11 de novembre: serveis mínims",
    es: "Huelga general del 11 de noviembre: servicios mínimos",
    en: "General strike on 11 November: what runs",
  },
  grossa: {
    ca: "La Grossa de Cap d'Any 2026: resultats i premis",
    es: "La Grossa de Cap d'Any 2026: resultados y premios",
    en: "La Grossa de Cap d'Any 2026: results and prizes",
  },
  easter2027: {
    ca: "Setmana Santa 2027 a Catalunya: festius i vacances escolars",
    es: "Semana Santa 2027 en Cataluña: festivos y vacaciones escolares",
    en: "Easter 2027 in Catalonia: public and school holidays",
  },
  bridges2027: {
    ca: "Ponts 2027 a Catalunya: quins dies demanar",
    es: "Puentes 2027 en Cataluña: qué días pedir",
    en: "Long weekends 2027 in Catalonia: days to book",
  },
  loteriaNadal: {
    ca: "Loteria de Nadal 2026: premis i on ha tocat a Catalunya",
    es: "Lotería de Navidad 2026: premios y dónde ha tocado en Cataluña",
    en: "Spanish Christmas Lottery 2026: prizes and results",
  },
  barcelonaDecember: {
    ca: "Què fer a Barcelona al desembre 2026",
    es: "Qué hacer en Barcelona en diciembre 2026",
    en: "Barcelona in December 2026: what's on and what's open",
  },
  reis: {
    ca: "Cavalcada de Reis 2027 a Barcelona: horari i recorregut",
    es: "Cabalgata de Reyes 2027 en Barcelona: horario y recorrido",
    en: "Three Kings Parade 2027 in Barcelona: times and route",
  },
  // 3 Dec 2026 (lot 35C): TMB restored the service on 2 Dec (note of 30 Nov); the label says so, the shuttle is gone.
  l2Closure: {
    ca: "L2 entre La Pau i Gorg: metro restablert des del 2 de desembre",
    es: "L2 entre La Pau y Gorg: metro restablecido desde el 2 de diciembre",
    en: "Metro L2 between La Pau and Gorg: service restored on 2 December",
  },
  christmasLights: {
    ca: "Encesa de llums de Nadal 2026: Barcelona i 27 municipis",
    es: "Encendido de luces de Navidad 2026: Barcelona y 27 municipios",
    en: "Christmas lights switch-on 2026: Barcelona and 27 towns",
  },
  // Only days the strike's entry in strikes.ts lists (a test keeps them in step).
  strikeRenfe: {
    ca: "Vaga de Renfe al novembre: Rodalies i serveis mínims",
    es: "Huelga de Renfe en noviembre: Rodalies y servicios mínimos",
    en: "Renfe strike in November: Rodalies and what runs",
  },
  strikeEducation: {
    ca: "Vaga a l'educació del 26 de novembre: hi ha escola?",
    es: "Huelga en la educación del 26 de noviembre: ¿hay colegio?",
    en: "Catalonia teachers' strike on 26 November: is there school?",
  },
  // Evergreen link label: no month and no week (the page's own title carries them).
  strikesSpain: {
    ca: "Vagues a Espanya: calendari i serveis mínims",
    es: "Huelgas en España: calendario y servicios mínimos",
    en: "Strikes in Spain: dates and minimum services",
  },
  railStrike17n: {
    ca: "Vaga de trens del 17 de novembre a Espanya: Cercanías i AVE",
    es: "Huelga de trenes del 17 de noviembre en España: Cercanías y AVE",
    en: "Spain rail strike on 17 November: Cercanías and AVE",
  },
  // 17 Nov 2026: link labels in the searched words ("huelga 19 noviembre", "huelga 20 noviembre 2026"), with what each day holds.
  // 18 Nov 2026: SCF called off the Adif strike on the 19th (SCFCOM 38).
  strike19n: {
    ca: "Vaga del 19 de novembre de 2026: metges i neteja; Adif, desconvocada",
    es: "Huelga del 19 de noviembre de 2026: médicos y limpieza; Adif, desconvocada",
    en: "Strikes on 19 November 2026 in Spain: doctors, cleaning; Adif called off",
  },
  strike20n: {
    ca: "Vaga del 20 de novembre de 2026: estudiants, metges i Madrid",
    es: "Huelga del 20 de noviembre de 2026: estudiantes, médicos y Madrid",
    en: "Strikes on 20 November 2026 in Spain: students, doctors, Madrid",
  },
  // 19 Nov 2026: link labels in the searched words ("huelga 23 noviembre 2026", "huelga renfe 23 noviembre", "vaga 26 novembre").
  // 20 Nov 2026: SEMAF called off the 23rd's Renfe strike (nº 2026-38); the label says so.
  strike23n: {
    ca: "Vaga del 23 de novembre de 2026: la de Renfe (SEMAF), desconvocada; Correus i metges",
    es: "Huelga del 23 de noviembre de 2026: la de Renfe (SEMAF), desconvocada; Correos y médicos",
    en: "Strikes on 23 November 2026 in Spain: Renfe strike (SEMAF) called off; Correos, doctors",
  },
  strike26n: {
    ca: "Vaga del 26 de novembre de 2026: educació a Catalunya, metges i Madrid",
    es: "Huelga del 26 de noviembre de 2026: educación en Cataluña, médicos y Madrid",
    en: "Strikes on 26 November 2026: Catalonia schools, doctors, Madrid",
  },
  granRecapte: {
    ca: "Gran Recapte 2026: dies, voluntariat i on donar",
    es: "Gran Recapte 2026: días, voluntariado y dónde donar",
    en: "Gran Recapte 2026 food drive: dates and how to help",
  },
  christmasTransport: {
    ca: "Metro, bus i Rodalies per Nadal i Cap d'Any 2026-27",
    es: "Metro, bus y Rodalies en Navidad y Nochevieja 2026-27",
    en: "Barcelona public transport at Christmas and New Year 2026-27",
  },
  schoolFreeDays: {
    ca: "Dies de lliure disposició 2026-2027 per municipi",
    es: "Días de libre disposición 2026-2027 por municipio",
    en: "School free days 2026-2027 by town",
  },
  // No date: the rail is stored in other pages' bodies until they are republished.
  postalVote: {
    ca: "Vot per correu el 29N: terminis i com fer-ho",
    es: "Voto por correo el 29N: plazos y cómo hacerlo",
    en: "Postal vote for 29 November: deadlines and how to apply",
  },
  decemberBridgeSpain: {
    ca: "Pont de desembre 2026 a Espanya: on és festiu el dilluns 7",
    es: "Puente de diciembre 2026 en España: dónde es festivo el lunes 7",
    en: "Is 7 December a holiday in Spain? Region by region",
  },
  // No deadline: the rail is stored in other pages' bodies until they are republished.
  foreignVote: {
    ca: "Vot dels estrangers a les municipals del 2027: qui pot votar i com",
    es: "Voto de los extranjeros en las municipales de 2027: quién puede votar y cómo",
    en: "Can foreigners vote in Spain's 2027 local elections? Who and how",
  },
  payDates: {
    ca: "Quan es cobra l'atur i la pensió: calendari de pagaments",
    es: "Cuándo se cobra el paro y la pensión: calendario de pagos",
    en: "When unemployment benefit and pensions are paid in Spain",
  },
  shopsSpainDecember: {
    ca: "Botigues obertes el 6, 7 i 8 de desembre de 2026, per comunitat",
    es: "Tiendas abiertas el 6, 7 y 8 de diciembre de 2026, por comunidad",
    en: "Shops open on 6, 7 and 8 December 2026 in Spain, by region",
  },
  padro: {
    ca: "Com empadronar-se a Barcelona i Catalunya: documents i què fer sense contracte",
    es: "Cómo empadronarse en Barcelona y Cataluña: documentos y qué hacer sin contrato",
    en: "How to register on the padrón in Barcelona and Catalonia",
  },
  carnival: {
    ca: "Carnaval 2027 a Catalunya: dates, festius locals i rues",
    es: "Carnaval 2027 en Cataluña: fechas, festivos locales y rúas",
    en: "Carnival 2027 in Catalonia: dates, local holidays and parades",
  },
  winterSales: {
    ca: "Rebaixes d'hivern 2027 a Catalunya: què diu la llei i els teus drets",
    es: "Rebajas de enero 2027 en Cataluña: qué dice la ley y tus derechos",
    en: "Winter sales 2027 in Barcelona and Catalonia: the law and your rights",
  },
  barcelonaWinter: {
    ca: "Barcelona al gener i al febrer del 2027: temps, festius i Carnaval",
    es: "Barcelona en enero y febrero de 2027: tiempo, festivos y Carnaval",
    en: "Barcelona in January and February 2027: weather, holidays and Carnival",
  },
  newYearChanges: {
    ca: "Què canvia l'1 de gener de 2027: salari mínim, pensions, IRPF i jubilació",
    es: "Qué cambia el 1 de enero de 2027: salario mínimo, pensiones, IRPF y jubilación",
    en: "What changes on 1 January 2027: minimum wage, pensions, income tax and retirement",
  },
  winterStart: {
    ca: "Quan comença l'hivern 2026: el 21 de desembre a les 21:50 i el dia més curt",
    es: "Cuándo empieza el invierno 2026: el 21 de diciembre a las 21:50 y el día más corto",
    en: "When winter starts in 2026: 21 December at 21:50, and the shortest day",
  },
  tsi: {
    ca: "Com demanar la targeta sanitària (TSI) a Catalunya",
    es: "Cómo pedir la tarjeta sanitaria (TSI) en Cataluña",
    en: "How to get the health card (TSI) in Catalonia",
  },
  nieTie: {
    ca: "NIE i TIE a Barcelona i Catalunya: quin et cal i com demanar-lo",
    es: "NIE y TIE en Barcelona y Cataluña: cuál necesitas y cómo pedirlo",
    en: "NIE and TIE in Barcelona and Catalonia: which one you need and how to apply",
  },
  farmersMarkets: {
    ca: "Mercats de pagès i venda de proximitat: on comprar directament al pagès",
    es: "Mercados payeses y venta de proximidad: dónde comprar directamente al payés",
    en: "Farmers' markets in Catalonia: buying direct with the Venda de Proximitat label",
  },
  deathSteps: {
    ca: "Què cal fer quan mor un familiar: tràmits i terminis",
    es: "Qué hacer cuando fallece un familiar: trámites y plazos",
    en: "What to do when someone dies in Spain: steps and deadlines",
  },
  incomeTax: {
    ca: "Trams de l'IRPF 2026 a Catalunya: escala estatal i catalana",
    es: "Tramos del IRPF 2026 en Cataluña: escala estatal y catalana",
    en: "Income tax in Spain 2026: rates and brackets in Catalonia",
  },
  beckhamLaw: {
    ca: "Llei Beckham: requisits, tipus del 24 % i model 149",
    es: "Ley Beckham: requisitos, tipo del 24 % y modelo 149",
    en: "Beckham law Spain: who qualifies, 24% tax and how to apply",
  },
};

/**
 * 25 Nov 2026: the strike guides that are about schools link the Spain school
 * calendar, where a family finds its community's Christmas dates and return day
 * in two taps (the "Go to your community" list). Hub path from school-spain/regions.ts.
 */
export function schoolSpainHubLink(locale: Locale): string {
  const label: Record<Locale, string> = {
    ca: "Calendari escolar a Espanya per comunitats: vacances de Nadal i tornada a classe",
    es: "Calendario escolar en España por comunidades: vacaciones de Navidad y vuelta a clase",
    en: "Spain school calendar by region: Christmas holidays and back-to-school dates",
  };
  return `[${label[locale]}](/${locale}/${HUB_PATHS[locale]}/)`;
}

export const RELATED_HEADING: Record<Locale, string> = {
  ca: "Continua llegint",
  es: "Sigue leyendo",
  en: "Keep reading",
};

/** `extra`: ready-made Markdown items appended to the list (tools that are routes, not B2 articles). */
export function b2Related(keys: B2Key[], locale: Locale, extra: string[] = []): Block[] {
  return [
    { type: "heading", level: 2, text: RELATED_HEADING[locale] },
    {
      type: "list",
      ordered: false,
      // 28 Nov 2026: never a page merged into a hub (MERGED_INTO).
      items: [...keys.filter((key) => !isMergedB2(key)).map((key) => b2link(key, locale, B2_TITLES[key][locale])), ...extra],
    },
  ] as Block[];
}

/**
 * The net salary calculator as a related-list item, for the newcomer guides
 * (padró, NIE/TIE): what a payslip leaves once you start working here.
 */
export function netSalaryRelatedItem(locale: Locale): string {
  const label = {
    ca: "Calculadora de sou net 2026: quant cobraràs al mes si véns a treballar",
    es: "Calculadora de sueldo neto 2026: cuánto cobrarás al mes si vienes a trabajar",
    en: "Spain net salary calculator 2026: what you take home each month if you come to work",
  }[locale];
  return `[${label}](${calcPath("net-salary", locale)})`;
}

/* -------------------------------------------------------------------------- */
/* Block helpers                                                              */
/* -------------------------------------------------------------------------- */

export function lead(text: string): Block {
  return { type: "paragraph", lead: true, text } as Block;
}

export function paras(...texts: string[]): Block[] {
  return texts.map((text) => ({ type: "paragraph", text }) as Block);
}

export function h2(heading: string, ...texts: string[]): Block[] {
  return [{ type: "heading", level: 2, text: heading } as Block, ...paras(...texts)];
}

export function h3(heading: string, ...texts: string[]): Block[] {
  return [{ type: "heading", level: 3, text: heading } as Block, ...paras(...texts)];
}

export function callout(
  tone: "info" | "tip" | "warning" | "official",
  title: string,
  text: string,
): Block {
  return { type: "callout", tone, title, text } as Block;
}

export function list(...items: string[]): Block {
  return { type: "list", ordered: false, items } as Block;
}

export function table(
  caption: string,
  headers: string[],
  rows: string[][],
  note?: string,
): Block {
  return {
    type: "table",
    caption,
    headers,
    rows,
    stickyColumn: 0,
    ...(note ? { note } : {}),
  } as Block;
}

export function keyFacts(title: string, items: { label: string; value: string }[]): Block {
  return { type: "keyFacts", title, items } as Block;
}

export function steps(title: string, items: { title: string; text: string }[]): Block {
  return { type: "steps", title, items } as Block;
}

/**
 * A folded stretch (3 Dec 2026, lot 33B; blocks.ts `foldStart`): the blocks in
 * between render inside one closed <details> under `summary`. For archives and
 * reference sections of the long hubs, never for the answer.
 */
export function fold(summary: string, blocks: Block[], id?: string): Block[] {
  if (blocks.length === 0) return [];
  return [{ type: "foldStart", summary, ...(id ? { id } : {}) } as Block, ...blocks, { type: "foldEnd" } as Block];
}

export function faq(items: { question: string; answer: string; id?: string }[]): Block {
  return { type: "faq", items } as Block;
}

/* -------------------------------------------------------------------------- */
/* Article shape                                                              */
/* -------------------------------------------------------------------------- */

export interface B2Source {
  name: string;
  url: string;
  publisher?: string | null;
  /** Bulletin and publication date, e.g. "DOGC núm. 9551, 27.11.2025": printed after the publisher, never the read date. */
  ref?: string | null;
}

export interface B2Edition {
  path: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  blocks: Block[];
}

export interface B2Article {
  key: B2Key;
  entryKey: string;
  /** 1 Dec 2026: the entry type the publisher writes; "guide" when absent. "news" only for a strike news piece (strike-news.ts). */
  entryType?: "guide" | "news";
  categoryKey: string;
  /** Image key in the manifest, when the file exists. */
  heroKey?: string;
  heroAlt?: Record<Locale, string>;
  heroCaption?: Record<Locale, string>;
  /** Why there is no hero, when no licensed photograph shows the page's subject (see ArticleSpec). */
  noPhotoReason?: string;
  /**
   * A second, different photograph for part-way down the article.
   *
   * It must not be the hero. The first version of this batch spliced the hero
   * into the body as well, so every page showed the same picture twice - once
   * in the header the template renders, once again six blocks later.
   */
  secondaryKey?: string;
  secondaryAlt?: Record<Locale, string>;
  secondaryCaption?: Record<Locale, string>;
  sources: B2Source[];
  /** ISO date the variable data was last checked against the sources. */
  verifiedAt: string;
  publishedAt: string;
  editions: Record<Locale, B2Edition>;
}

/**
 * A page published in Spanish only (6 Nov 2026: the 11N city pages, for
 * searches from the rest of Spain). It has no registry key, since `B2_PATHS`
 * holds three paths per key; its path lives with the page.
 */
export type B2SpanishArticle = Omit<B2Article, "key" | "editions"> & { editions: { es: B2Edition } };

/**
 * A page with no registry key in Spanish and, when written, Catalan and
 * English (10 Nov 2026: the 11N city pages and the Spain-wide 11N page). Its
 * paths live with the page; the three editions share one entry, so hreflang
 * links them.
 */
export type B2UnkeyedArticle = Omit<B2Article, "key" | "editions"> & { editions: { es: B2Edition } & Partial<Record<"ca" | "en", B2Edition>> };

/** The label of `verifiedLine`; the answer-first layout (lib/layout/answer-first.ts) finds the callout by it. */
export const VERIFIED_LABEL: Record<Locale, string> = {
  ca: "Última verificació de les dades d'aquesta pàgina",
  es: "Última verificación de los datos de esta página",
  en: "Data on this page last verified",
};

/** "Última verificació" line, printed where a reader will actually see it. */
export function verifiedLine(locale: Locale, isoDate: string): string {
  const label = VERIFIED_LABEL;
  const [year, month, day] = isoDate.split("-");
  const months: Record<Locale, string[]> = {
    ca: ["gener", "febrer", "març", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre"],
    es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  };
  const monthName = months[locale][Number(month) - 1] ?? month ?? "";
  const date =
    locale === "en"
      ? `${Number(day)} ${monthName} ${year}`
      : `${Number(day)} ${locale === "ca" && /^[ao]/.test(monthName) ? "d'" : "de "}${monthName} de ${year}`;
  // Plain text: the callout renders its title without inline markdown.
  return `${label[locale]}: ${date}.`;
}

export const READ_NEXT: Record<Locale, string> = {
  ca: "Llegeix també",
  es: "Lee también",
  en: "Read next",
};

/**
 * Puts the first two "Keep reading" links in a box early in the article.
 *
 * GA4 (28 days to 17 Oct 2026): 1.33 pages per session — readers finish the
 * answer and leave, because the only onward links sit below the FAQ where
 * few scroll. The box repeats links that are already in the related rail, so
 * it adds no new target; it only moves the next step to where people are.
 * Short articles (fewer than three sections) are left alone.
 */
export function withReadNext(blocks: Block[], locale: Locale): Block[] {
  const relatedAt = blocks.findIndex(
    (block) => block.type === "heading" && (block as { text?: string }).text === RELATED_HEADING[locale],
  );
  const list = blocks[relatedAt + 1] as { type?: string; items?: string[] } | undefined;
  if (relatedAt < 0 || list?.type !== "list" || !list.items?.length) return blocks;

  const sections = blocks
    .map((block, index) => ({ block, index }))
    .filter(({ block, index }) => index < relatedAt && block.type === "heading" && (block as { level?: number }).level === 2)
    .map(({ index }) => index);
  if (sections.length < 3) return blocks;

  // Before the second section, not the middle: GA4 shows only 11.5% of
  // mobile page views reach 90% depth, so a mid-page box is already past
  // most readers (UX audit, 17 Oct 2026).
  const at = sections[1] ?? sections[0]!;
  const box = { type: "callout", tone: "tip", title: READ_NEXT[locale], text: list.items.slice(0, 2).join(" · ") } as Block;
  return [...blocks.slice(0, at), box, ...blocks.slice(at)];
}
