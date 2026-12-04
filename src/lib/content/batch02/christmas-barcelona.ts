import { SHOPS } from "./shops";
import { weatherMonthLink } from "./climate-anchors";
import { shortDate } from "@/lib/content/holidays/calendar";
import type { Locale } from "@/lib/i18n/config";
import { fairsHubPath } from "@/lib/programmatic/christmas-fairs/paths";

import { CALENDAR_FAIRS, SAGRADA_2026 } from "./christmas";
import { calendarFaq, christmasCalendar, type CalendarFairs } from "./christmas-calendar";
import { lightsPast } from "./christmas-lights";
import { LIGHTS_TOWNS } from "./christmas-lights-towns";

import {
  ANNOUNCED_2026,
  ANNOUNCEMENTS_CHECKED,
  DAYS,
  FESTIVE_VERIFIED,
  LIGHTS_PLAN_2026,
  MOBILITY_2025,
  PAST,
  SIGHT_SOURCES,
  SWITCH_ON_HISTORY,
  SWITCH_ON_HISTORY_CHECKED,
  WATCH,
  dateYear,
  dayDate,
  lightingHours2025,
  metroRows,
  placePhrase,
  sightRows,
  span,
  type Announcement,
  type Announcements,
} from "./festive";
import {
  b2Related,
  b2link,
  callout,
  faq,
  h2,
  keyFacts,
  lead,
  list,
  paras,
  table,
  verifiedLine,
  type B2Article,
  type B2Source,
} from "./shared";
import { caAl, caDel, caEl } from "@/lib/programmatic/holidays/format";

/**
 * Christmas in Barcelona 2026: the hub over the lights, the nativity scene,
 * the markets guide, what is open on the holidays and the New Year page.
 *
 * Every date comes from `festive.ts` (checked 25 Oct 2026). Nothing for
 * 2026-27 had been announced that day except the lighting plan of 9 July, so
 * the leads say "not announced yet" and give last year's dates with their
 * year. Filling ANNOUNCED_2026 switches them to the official date.
 *
 * 30 Oct 2026, seasonal top-3 push: still nothing announced (re-read that
 * afternoon). The leads and the FAQ now give the pattern of the last three
 * switch-ons from the City Council's own notes (SWITCH_ON_HISTORY: Passeig de
 * Gràcia, 18:00, and who switched the lights on), the questions people ask
 * ("a quina hora", "on", "qui encén els llums") each get an FAQ entry, and the
 * ca/es titles promise date, time and place, as the pages above us do. The
 * title, like the description, switches to the official date by itself.
 *
 * 31 Oct 2026: one sentence in "More Christmas events in the city" links the
 * new "Barcelona in December" hub (group `barcelona-december-links`).
 *
 * 31 Oct 2026: the cavalcada sentence (shared with the New Year's Eve page)
 * ends with a link to the new Three Kings parade page, which carries the
 * route, the passing times and the other towns (group `reis-2027-links`).
 *
 * 3 Nov 2026, CTR sweep: still no date (press room and barcelona.cat/nadal
 * re-read). The pending titles said "data, hora i lloc" / "fecha, hora y
 * lugar", a 2026 date the page cannot give: they now say it is still to be
 * confirmed, and the descriptions open with the searchers' question ("cuándo
 * encienden las luces de navidad en barcelona 2026", "encesa llums nadal
 * barcelona 2026"), last year's day and the 130 km planned on 9 July.
 *
 * 4 Nov 2026: the lights section links the new lights page (Barcelona and 25
 * towns, group `llums-nadal-links`), and the 2025 nightly hours now come from
 * festive.ts (the City Council's note lists the late days, 24, 25 and 31
 * December and 5 January; the old line said "the nights before holidays").
 * Titles and descriptions untouched: they are inside the 3 Nov window.
 *
 * The markets are not repeated here: the Christmas markets guide carries them.
 * No new photograph: the hero is the Christmas-lights picture already in the
 * manifest (the shops guide's lead image), because the publisher refuses an
 * article without one.
 */

const SOURCES: B2Source[] = [
  { name: "Barcelona consolida el festival de Llums de Nadal (pla del 2026)", url: LIGHTS_PLAN_2026.url, publisher: "Ajuntament de Barcelona" },
  { name: "Barcelona encendrà els llums de Nadal el dissabte 22 de novembre (2025)", url: PAST.lights2025.url, publisher: "Ajuntament de Barcelona" },
  { name: "Acreditació per a cobrir l'Encesa de llums de Barcelona del Nadal 2025", url: SWITCH_ON_HISTORY[0]!.callUrl, publisher: "Ajuntament de Barcelona" },
  { name: "Barcelona encén el Nadal amb la il·luminació simultània de tots els barris (2025)", url: SWITCH_ON_HISTORY[0]!.reportUrl, publisher: "Ajuntament de Barcelona" },
  { name: "Afectacions de la mobilitat per l'encesa de llums de Nadal 2025", url: MOBILITY_2025.url, publisher: "Ajuntament de Barcelona" },
  { name: "Barcelona prepara un Nadal amb més llums (2024)", url: PAST.lights2024.url, publisher: "Ajuntament de Barcelona" },
  { name: "Jaume Collboni presideix l'acte d'encesa dels llums de Nadal (2024)", url: SWITCH_ON_HISTORY[1]!.callUrl, publisher: "Ajuntament de Barcelona" },
  { name: "Barcelona encén els llums de Nadal 2024", url: SWITCH_ON_HISTORY[1]!.reportUrl, publisher: "Ajuntament de Barcelona" },
  { name: "La Comissió de Govern aprova els horaris de l'enllumenat de Nadal (2023)", url: PAST.lights2023.url, publisher: "Ajuntament de Barcelona" },
  { name: "L'alcalde Jaume Collboni presideix l'acte d'Encesa de Llums de Nadal 2023", url: SWITCH_ON_HISTORY[2]!.callUrl, publisher: "Ajuntament de Barcelona" },
  { name: "Barcelona vibra amb la màgia del Nadal (programa del 2025)", url: PAST.programme2025.url, publisher: "Ajuntament de Barcelona" },
  { name: "Pessebre tradicional de Sant Jaume 2025", url: PAST.pessebre2025.url, publisher: "Ajuntament de Barcelona" },
  { name: "El Pessebre tradicional de Barcelona 2024 es trasllada a l'Ajuntament", url: PAST.pessebre2024.url, publisher: "Ajuntament de Barcelona" },
  { name: "Nadal a Barcelona", url: WATCH.christmasSite, publisher: "Ajuntament de Barcelona" },
  { name: "Servei de Premsa: Nadal 2026", url: WATCH.pressTag, publisher: "Ajuntament de Barcelona" },
  { name: "Tradicions de Nadal", url: "https://www.barcelona.cat/nadal/ca/tradicions/tradicions-de-nadal", publisher: "Ajuntament de Barcelona" },
  { name: "Metro and bus opening hours", url: WATCH.tmbHours, publisher: "TMB" },
  { name: "Horaris especials del metro i els autobusos de TMB la vigília de Nadal (2025)", url: PAST.tmbChristmas2025.url, publisher: "Ajuntament de Barcelona / TMB" },
  { name: "Calendari de festes laborals 2026", url: "https://treball.gencat.cat/ca/ambits/relacions_laborals/ci/calendari_laboral/calendari-festes-2026/", publisher: "Generalitat de Catalunya" },
  { name: "Calendari de festes laborals 2027", url: "https://treball.gencat.cat/ca/ambits/relacions_laborals/ci/calendari_laboral/calendari-festes-2027/", publisher: "Generalitat de Catalunya" },
  { name: "Llei 18/2017, de comerç, serveis i fires (articles 36 i 37)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2017-11320", publisher: "BOE" },
  { name: "Resolució EMT/4342/2025, dies d'obertura comercial dels municipis per al 2026", url: "https://portaldogc.gencat.cat/utilsEADOP/AppJava/PdfProviderServlet?documentId=1030324&type=01&language=ca_ES", publisher: "DOGC" },
  { name: "Sagrada Família: schedules", url: SIGHT_SOURCES.sagradaFamilia, publisher: "Junta Constructora del Temple de la Sagrada Família" },
  { name: "La Pedrera: practical information", url: SIGHT_SOURCES.pedrera, publisher: "Fundació Catalunya La Pedrera" },
  { name: "Casa Batlló: opening hours", url: SIGHT_SOURCES.batllo, publisher: "Casa Batlló" },
  { name: "MNAC: horaris i preus", url: SIGHT_SOURCES.mnac, publisher: "Museu Nacional d'Art de Catalunya" },
  { name: "Museu Picasso: tickets and opening hours", url: SIGHT_SOURCES.picasso, publisher: "Museu Picasso" },
  { name: "The traditional method", url: "https://www.cava.wine/en/origin-cava/traditional-method-champenoise/", publisher: "D.O. Cava" },
  { name: "Cava zones", url: "https://www.cava.wine/en/origin-cava/4-zones/", publisher: "D.O. Cava" },
];

export const CHRISTMAS_BARCELONA_META: Record<Locale, { path: string; title: string; seoTitle: string; seoDescription: string; excerpt: string }> = {
  ca: {
    path: "guies/nadal-a-barcelona",
    title: "Encesa de llums de Nadal a Barcelona 2026: quan, pessebre de Sant Jaume i què obre",
    seoTitle: "Encesa de llums de Nadal Barcelona 2026: data per confirmar",
    seoDescription:
      "L'encesa dels llums de Nadal de Barcelona 2026, els carrers il·luminats, el pessebre de Sant Jaume i què obre el 25 i 26 de desembre i l'1 i 6 de gener.",
    excerpt:
      "El Nadal a Barcelona el 2026: l'encesa dels llums i els carrers, el pessebre de la plaça de Sant Jaume, què obre els festius, el metro i les tradicions.",
  },
  es: {
    path: "guias/navidad-en-barcelona",
    title: "Encendido de luces de Navidad en Barcelona 2026: cuándo, belén de Sant Jaume y qué abre",
    seoTitle: "Encendido luces Navidad Barcelona 2026: fecha por confirmar",
    seoDescription:
      "Encendido de las luces de Navidad de Barcelona 2026, calles iluminadas, el belén de Sant Jaume y qué abre el 25 y 26 de diciembre y el 1 y 6 de enero.",
    excerpt:
      "La Navidad en Barcelona en 2026: el encendido de las luces y sus calles, el belén de la plaza de Sant Jaume, qué abre los festivos, el metro y las tradiciones.",
  },
  en: {
    path: "guides/christmas-in-barcelona",
    title: "Christmas in Barcelona 2026: lights switch-on, nativity scene and what's open",
    seoTitle: "Barcelona Christmas lights 2026: streets, switch-on date TBC",
    seoDescription:
      "Barcelona Christmas lights 2026: switch-on date and streets, the Plaça Sant Jaume nativity scene, and what is open on 25-26 December and 1 and 6 January.",
    excerpt:
      "Christmas in Barcelona in 2026: the lights switch-on and the lit streets, the nativity scene, what is open on the holidays, the metro and the traditions.",
  },
};

const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 155;
/** The first option that fits, or the last one. */
const fit = (options: string[], limit: number): string => options.find((o) => o.length <= limit) ?? options[options.length - 1]!;

/**
 * The search title. Until the date is out, the stored one, which promises
 * date, time and place (the page gives the last three years' and says 2026's
 * is pending). Once ANNOUNCED_2026 has it, the date itself, in the searchers'
 * words: "encesa de llums", "encendido luces navidad barcelona 2026".
 */
export function christmasBarcelonaTitle(locale: Locale, facts: Announcements = ANNOUNCED_2026): string {
  const a = facts.lightsSwitchOn;
  if (!a) return CHRISTMAS_BARCELONA_META[locale].seoTitle;
  const day = dayDate(a.date, locale, false);
  const short = shortDate(a.date, locale);
  const options: Record<Locale, string[]> = {
    ca: [`Encesa de llums de Nadal Barcelona 2026: ${day}`, `Encesa de llums Barcelona 2026: ${day}`, `Encesa de llums de Nadal Barcelona 2026: ${short}`],
    es: [`Encendido luces Navidad Barcelona 2026: ${day}`, `Encendido luces Navidad Barcelona 2026: ${short}`],
    en: [`Barcelona Christmas lights 2026: switch-on ${day}`, `Barcelona Christmas lights 2026: switch-on ${short}`],
  };
  return fit(options[locale], TITLE_LIMIT);
}

/**
 * The snippet answers "when are the lights switched on": the official date
 * once ANNOUNCED_2026 has it, otherwise "no official date yet" with last
 * year's day, time and place (top-3 push, 30 Oct 2026: 2,600 impressions a
 * week ask "cuándo encienden las luces" and the old snippet did not say).
 */
export function christmasBarcelonaDescription(locale: Locale, facts: Announcements = ANNOUNCED_2026): string {
  const a = facts.lightsSwitchOn;
  if (a) {
    const day = dayDate(a.date, locale);
    const t = a.lightsOn ?? a.time;
    const at = t ? { ca: ` a les ${t}`, es: ` a las ${t}`, en: ` at ${t}` }[locale] : "";
    const options: Record<Locale, string[]> = {
      ca: [
        `Encesa de llums de Nadal de Barcelona 2026: el ${day}${at}. Carrers il·luminats, pessebre de Sant Jaume i què obre per Nadal.`,
        `Encesa de llums de Nadal de Barcelona 2026: el ${day}${at}. Carrers il·luminats i què obre per Nadal.`,
      ],
      es: [
        `Encendido de luces de Navidad de Barcelona 2026: el ${day}${at}. Calles iluminadas, belén de Sant Jaume y qué abre en Navidad.`,
        `Encendido de luces de Navidad de Barcelona 2026: el ${day}${at}. Calles iluminadas y qué abre en Navidad.`,
      ],
      en: [
        `Barcelona Christmas lights 2026: switch-on on ${day}${at}. Lit streets, the Plaça Sant Jaume nativity scene and what's open.`,
        `Barcelona Christmas lights 2026: switch-on on ${day}${at}. Lit streets and what's open at Christmas.`,
      ],
    };
    return fit(options[locale], DESCRIPTION_LIMIT);
  }
  // CTR sweep, 3 Nov 2026: the searchers' question first ("cuando encienden las
  // luces de navidad en barcelona 2026", 610 impressions in two weeks), then
  // the honest answer, last year's day and the 2026 plan the lead states.
  const last = dayDate(PAST.lights2025.switchOn, locale, false);
  const km = LIGHTS_PLAN_2026.km;
  const options: Record<Locale, string[]> = {
    // Catalan searchers type "encesa llums nadal barcelona 2026": their words lead.
    ca: [
      `Encesa de llums de Nadal Barcelona 2026: encara sense data oficial (el 2025, ${last}, 18:00). Previstos ${km} km de carrers amb llums.`,
      `Encesa de llums de Nadal Barcelona 2026: encara sense data oficial (2025: ${last}, 18:00). Previstos ${km} km de carrers amb llums.`,
      `Encesa de llums de Nadal de Barcelona 2026: encara sense data oficial (el 2025, ${last}, a les 18:00 al passeig de Gràcia). Què obre.`,
    ],
    es: [
      `¿Cuándo encienden las luces de Navidad en Barcelona 2026? Aún sin fecha oficial (en 2025, ${last}, 18:00). Previstos ${km} km de calles con luces.`,
      `¿Cuándo encienden las luces de Navidad en Barcelona 2026? Aún sin fecha (2025: ${last}, 18:00). Previstos ${km} km de calles con luces.`,
      `Encendido de luces de Navidad de Barcelona 2026: aún sin fecha oficial (en 2025, ${last}, a las 18:00 en el paseo de Gràcia). Qué abre.`,
    ],
    en: [
      `When are Barcelona's Christmas lights switched on in 2026? No official date yet (2025: ${last}, 18:00). ${km} km of lit streets planned.`,
      `Barcelona Christmas lights 2026: switch-on date not announced yet (2025: ${last}, 18:00, Passeig de Gràcia). Lit streets, what's open.`,
    ],
  };
  return fit(options[locale], DESCRIPTION_LIMIT);
}

/* -------------------------------------------------------------------------- */
/* Sentences that change when a date is announced                             */
/* -------------------------------------------------------------------------- */

export function when(item: Announcement, locale: Locale): string {
  // Lights switch-on: the moment the lights come on when the note gives it apart from the show's start.
  const t = item.lightsOn ?? item.time;
  const time = t ? (locale === "en" ? ` at ${t}` : locale === "es" ? ` a las ${t}` : ` a les ${t}`) : "";
  const place = item.place ? ` (${item.place[locale]})` : "";
  return `${locale === "en" ? "" : "el "}${dayDate(item.date, locale)}${time}${place}`;
}

/**
 * 25 Nov 2026 (factual consistency): the lead prints the switch-on announcement's
 * "about 140 km" while the July plan says 130 km; the plan section now says so.
 * Re-read today, ajuntament.barcelona.cat/premsa/2026/11/09/barcelona-llums-de-nadal-arrenca-amb-lencesa-de-lenllumenat-nadalenc-el-26-de-novembre/:
 * "La il·luminació nadalenca arriba a prop de 140 km de carrer a tots els districtes".
 * Empty until the announcement is in ANNOUNCED_2026.
 */
function planKmNote(locale: Locale): string {
  const km = ANNOUNCED_2026.lightsSwitchOn?.km;
  if (!km || km === LIGHTS_PLAN_2026.km) return "";
  return {
    ca: ` (el comunicat de l'encesa del 9 de novembre ja parla de prop de ${km} km)`,
    es: ` (el comunicado del encendido del 9 de noviembre ya habla de cerca de ${km} km)`,
    en: ` (the 9 November switch-on announcement already says about ${km} km)`,
  }[locale];
}

export const CHECKED: Record<Locale, string> = {
  ca: `comprovat ${caEl(dateYear(ANNOUNCEMENTS_CHECKED, "ca"))}`,
  es: `comprobado el ${dateYear(ANNOUNCEMENTS_CHECKED, "es")}`,
  en: `checked on ${dateYear(ANNOUNCEMENTS_CHECKED, "en")}`,
};

/**
 * 1 Dec 2026 (PLA 3.4, factual tense fix): after the switch-on (LIGHTS_PAST_FROM, 27 Nov 00:00) the lead still said
 * "Barcelona encén / enciende / switches on ... the City Council has announced" and "Enguany hi haurà" on the live
 * page, while the lights page and this page's FAQ were already in the past tense. `now` picks the phase; the body is
 * stored, so the group `christmas-bcn` must be published on or after 27 Nov for the past tense to show.
 */
export function lightsLead(locale: Locale, facts: Announcements = ANNOUNCED_2026, now: Date = new Date()): string {
  const a = facts.lightsSwitchOn;
  const past = Boolean(a) && lightsPast(now);
  const plan: Record<Locale, string> = {
    ca: `Per a enguany preveu ${LIGHTS_PLAN_2026.km} km de carrers il·luminats, amb els llums d'autor de nou a cinc carrers del centre i dos emplaçaments nous: la Rambla de Prim i el passeig de Maragall.`,
    es: `Para este año prevé ${LIGHTS_PLAN_2026.km} km de calles iluminadas, con las luces de autor de nuevo en cinco calles del centro y dos emplazamientos nuevos: la Rambla de Prim y el paseo de Maragall.`,
    en: `This year it plans ${LIGHTS_PLAN_2026.km} km of lit streets, with designer lights back on five central streets and in two new places, Rambla de Prim and Passeig de Maragall.`,
  };
  if (a?.km) {
    plan.ca = `Enguany hi haurà prop de ${a.km} km de carrers il·luminats, amb els llums d'autor de nou a cinc carrers del centre i dos emplaçaments nous: la Rambla de Prim i el passeig de Maragall.`;
    plan.es = `Este año habrá cerca de ${a.km} km de calles iluminadas, con las luces de autor de nuevo en cinco calles del centro y dos emplazamientos nuevos: la Rambla de Prim y el paseo de Maragall.`;
    plan.en = `This year there will be about ${a.km} km of lit streets, with designer lights back on five central streets and in two new places, Rambla de Prim and Passeig de Maragall.`;
    if (past) {
      plan.ca = `Enguany hi ha prop de ${a.km} km de carrers il·luminats, amb els llums d'autor de nou a cinc carrers del centre i dos emplaçaments nous: la Rambla de Prim i el passeig de Maragall.`;
      plan.es = `Este año hay cerca de ${a.km} km de calles iluminadas, con las luces de autor de nuevo en cinco calles del centro y dos emplazamientos nuevos: la Rambla de Prim y el paseo de Maragall.`;
      plan.en = `This year there are about ${a.km} km of lit streets, with designer lights back on five central streets and in two new places, Rambla de Prim and Passeig de Maragall.`;
    }
  }
  if (a && past) {
    const head: Record<Locale, string> = {
      ca: `**Barcelona va encendre els llums de Nadal ${when(a, "ca")}**, com havia anunciat l'Ajuntament.`,
      es: `**Barcelona encendió las luces de Navidad ${when(a, "es")}**, como había anunciado el Ayuntamiento.`,
      en: `**Barcelona switched on its Christmas lights on ${when(a, "en")}**, as the City Council had announced.`,
    };
    const who = a.who
      ? {
          ca: ` Segons l'anunci, l'encesa anava a càrrec de ${a.who.ca}.`,
          es: ` Según el anuncio, el encendido corría a cargo de ${a.who.es}.`,
          en: ` According to the announcement, the lights were to be switched on by ${a.who.en}.`,
        }[locale]
      : "";
    return `${head[locale]}${who} ${plan[locale]}`;
  }
  if (a) {
    const head: Record<Locale, string> = {
      ca: `**Barcelona encén els llums de Nadal ${when(a, "ca")}**, segons ha anunciat l'Ajuntament.`,
      es: `**Barcelona enciende las luces de Navidad ${when(a, "es")}**, según ha anunciado el Ayuntamiento.`,
      en: `**Barcelona switches on its Christmas lights on ${when(a, "en")}**, the City Council has announced.`,
    };
    const who = a.who
      ? {
          ca: ` Segons l'anunci, l'encesa anirà a càrrec de ${a.who.ca}.`,
          es: ` Según el anuncio, el encendido correrá a cargo de ${a.who.es}.`,
          en: ` According to the announcement, the lights will be switched on by ${a.who.en}.`,
        }[locale]
      : "";
    return `${head[locale]}${who} ${plan[locale]}`;
  }
  const head: Record<Locale, string> = {
    ca: `**L'Ajuntament encara no ha anunciat la data de l'encesa dels llums de Nadal de Barcelona 2026** (${CHECKED.ca}). ${historySentence("ca")}`,
    es: `**El Ayuntamiento aún no ha anunciado la fecha del encendido de las luces de Navidad de Barcelona 2026** (${CHECKED.es}). ${historySentence("es")}`,
    en: `**Barcelona has not announced the date of its 2026 Christmas lights switch-on yet** (${CHECKED.en}). ${historySentence("en")}`,
  };
  return `${head[locale]} ${plan[locale]}`;
}

/** The last three switch-ons, newest last: "el dijous 23 de novembre de 2023, el dijous 28 ... i el dissabte 22 de novembre de 2025". */
function historyDays(locale: Locale): string {
  const days = [...SWITCH_ON_HISTORY].reverse().map((s) => `${locale === "en" ? "" : "el "}${dayDate(s.date, locale)}`);
  const and = { ca: " i ", es: " y ", en: " and " }[locale];
  return `${days.slice(0, -1).join(", ")}${and}${days[days.length - 1]}`;
}

/**
 * The pattern, in one sentence: where, at what time and on which days, and
 * that the date was out by 23 October those years (City Council notes of
 * 23 Oct 2023, 14 Oct 2024 and 16 Oct 2025).
 */
function historySentence(locale: Locale): string {
  return {
    ca: `Els tres últims anys l'encesa es va fer al passeig de Gràcia a les 18:00, ${historyDays("ca")}, i aquells anys la data ja era pública el 23 d'octubre.`,
    es: `Los tres últimos años el encendido fue en el paseo de Gràcia a las 18:00, ${historyDays("es")}, y esos años la fecha ya era pública el 23 de octubre.`,
    en: `For the last three years the switch-on was on Passeig de Gràcia at 18:00, on ${historyDays("en")}, and in each of those years the date was public by 23 October.`,
  }[locale];
}

/** "L'alcalde..." -> "l'alcalde..." for the middle of a sentence. */
const lowerFirst = (value: string) => value.charAt(0).toLowerCase() + value.slice(1);

function timeAnswer(locale: Locale, facts: Announcements): string {
  const a = facts.lightsSwitchOn;
  if (a?.time && a.lightsOn && a.lightsOn !== a.time) {
    return {
      ca: `El 2026 l'acte comença a les ${a.time} i els llums s'encenen a les ${a.lightsOn}, segons l'Ajuntament. Els tres últims anys l'acte va començar a les 18:00.`,
      es: `En 2026 el acto empieza a las ${a.time} y las luces se encienden a las ${a.lightsOn}, según el Ayuntamiento. Los tres últimos años el acto empezó a las 18:00.`,
      en: `In 2026 the show starts at ${a.time} and the lights come on at ${a.lightsOn}, according to the City Council. For the last three years the ceremony started at 18:00.`,
    }[locale];
  }
  if (a?.time) {
    return {
      ca: `L'Ajuntament l'ha convocada ${when(a, "ca")}. Els tres últims anys va començar a les 18:00.`,
      es: `El Ayuntamiento lo ha convocado ${when(a, "es")}. Los tres últimos años empezó a las 18:00.`,
      en: `The City Council has called it for ${when(a, "en")}. For the last three years it started at 18:00.`,
    }[locale];
  }
  const pending = {
    ca: a ? "L'Ajuntament encara no ha dit l'hora de l'encesa del 2026." : "L'hora del 2026 encara no s'ha anunciat.",
    es: a ? "El Ayuntamiento aún no ha dicho la hora del encendido de 2026." : "La hora de 2026 aún no se ha anunciado.",
    en: a ? "The City Council has not given the time of the 2026 switch-on yet." : "The 2026 time has not been announced.",
  }[locale];
  return {
    ca: `${pending} El 2023, el 2024 i el 2025 l'acte va començar a les 18:00, segons les convocatòries de l'Ajuntament de la mateixa setmana (el primer anunci del 2023 i el del 2025 deien 18:30). El 2025 va durar uns vint minuts i va acabar amb un compte enrere que encén els llums de tota la ciutat alhora; després, els llums es van encendre cada dia a les 17:30.`,
    es: `${pending} En 2023, 2024 y 2025 el acto empezó a las 18:00, según las convocatorias del Ayuntamiento de la misma semana (el primer anuncio de 2023 y el de 2025 decían 18:30). En 2025 duró unos veinte minutos y acabó con una cuenta atrás que enciende las luces de toda la ciudad a la vez; después, las luces se encendieron cada día a las 17:30.`,
    en: `${pending} In 2023, 2024 and 2025 it started at 18:00, according to the City Council's press calls of that week (the first announcement in 2023 and in 2025 said 18:30). In 2025 it lasted about twenty minutes and ended with a countdown that switches on the lights across the city at once; after that, the lights came on at 17:30 every day.`,
  }[locale];
}

function placeAnswer(locale: Locale, facts: Announcements): string {
  const a = facts.lightsSwitchOn;
  if (a?.place) {
    return {
      ca: `Segons l'Ajuntament, el 2026 l'encesa és ${placePhrase(a, "ca")}. Els tres últims anys es va fer al passeig de Gràcia.`,
      es: `Según el Ayuntamiento, en 2026 el encendido es ${placePhrase(a, "es")}. Los tres últimos años fue en el paseo de Gràcia.`,
      en: `According to the City Council, the 2026 switch-on is ${placePhrase(a, "en")}. For the last three years it was on Passeig de Gràcia.`,
    }[locale];
  }
  return {
    ca: `Al passeig de Gràcia els tres últims anys: el 2024 i el 2025, al tram entre la ronda de Sant Pere i la Gran Via, amb un espectacle que acaba amb l'encesa simultània de tota la ciutat. ${a ? "L'anunci del 2026 encara no diu el lloc." : "Per al 2026 l'Ajuntament encara no ho ha confirmat."} El 2025 el passeig es va tancar al trànsit entre la Gran Via i el carrer d'Aragó des de les 17:30.`,
    es: `En el paseo de Gràcia los tres últimos años: en 2024 y 2025, en el tramo entre la ronda de Sant Pere y la Gran Via, con un espectáculo que acaba con el encendido simultáneo de toda la ciudad. ${a ? "El anuncio de 2026 aún no dice el lugar." : "Para 2026 el Ayuntamiento aún no lo ha confirmado."} En 2025 el paseo se cerró al tráfico entre la Gran Via y la calle Aragó desde las 17:30.`,
    en: `On Passeig de Gràcia for the last three years: in 2024 and 2025 on the stretch between Ronda de Sant Pere and Gran Via, with a show that ends with the whole city's lights coming on at once. ${a ? "The 2026 announcement does not give the place yet." : "The City Council has not confirmed the place for 2026."} In 2025 the avenue was closed to traffic between Gran Via and Carrer d'Aragó from 17:30.`,
  }[locale];
}

function whoAnswer(locale: Locale, facts: Announcements): string {
  const a = facts.lightsSwitchOn;
  const [y25, y24, y23] = SWITCH_ON_HISTORY;
  const past = {
    ca: `El 2025, ${lowerFirst(y25!.who.ca)}; el 2024 els van encendre ${lowerFirst(y24!.who.ca)}; i el 2023, ${lowerFirst(y23!.who.ca)}.`,
    es: `En 2025, ${lowerFirst(y25!.who.es)}; en 2024 las encendieron ${lowerFirst(y24!.who.es)}; y en 2023, ${lowerFirst(y23!.who.es)}.`,
    en: `In 2025, ${lowerFirst(y25!.who.en)}; in 2024 they were switched on by ${lowerFirst(y24!.who.en)}; and in 2023, ${lowerFirst(y23!.who.en)}.`,
  }[locale];
  if (a?.who) {
    return {
      ca: `Segons l'Ajuntament, el 2026 l'encesa anirà a càrrec de ${a.who.ca}. ${past}`,
      es: `Según el Ayuntamiento, en 2026 el encendido correrá a cargo de ${a.who.es}. ${past}`,
      en: `According to the City Council, the 2026 lights will be switched on by ${a.who.en}. ${past}`,
    }[locale];
  }
  return {
    ca: `Per al 2026 no s'ha anunciat, i els tres últims anys no hi ha hagut un padrí fix. ${past}`,
    es: `Para 2026 no se ha anunciado, y los tres últimos años no ha habido un padrino fijo. ${past}`,
    en: `It has not been announced for 2026, and in the last three years there was no regular guest of honour. ${past}`,
  }[locale];
}

/** The last three switch-ons, one row each, from the City Council's notes. */
function historyTable(locale: Locale) {
  const caption = { ca: "Les tres últimes enceses de llums de Barcelona", es: "Los tres últimos encendidos de luces de Barcelona", en: "Barcelona's last three Christmas lights switch-ons" }[locale];
  const headers = {
    ca: ["Any", "Dia i hora", "Lloc", "Qui va encendre els llums"],
    es: ["Año", "Día y hora", "Lugar", "Quién encendió las luces"],
    en: ["Year", "Day and time", "Place", "Who switched them on"],
  }[locale];
  const place = (stretch: boolean) =>
    stretch
      ? { ca: "Passeig de Gràcia, entre la ronda de Sant Pere i la Gran Via", es: "Paseo de Gràcia, entre la ronda de Sant Pere y la Gran Via", en: "Passeig de Gràcia, between Ronda de Sant Pere and Gran Via" }[locale]
      : { ca: "Passeig de Gràcia", es: "Paseo de Gràcia", en: "Passeig de Gràcia" }[locale];
  const rows = SWITCH_ON_HISTORY.map((s) => {
    const day = dayDate(s.date, locale);
    return [s.date.slice(0, 4), `${day.charAt(0).toUpperCase()}${day.slice(1)}, ${s.time}`, place(s.stretch), s.who[locale]];
  });
  const checked = dateYear(SWITCH_ON_HISTORY_CHECKED, locale);
  const note = {
    ca: `Hora i lloc, de la convocatòria de l'Ajuntament de la setmana de cada encesa; qui va encendre els llums, de la nota del mateix vespre. El primer anunci, a l'octubre, deia 18:30 el 2023 i el 2025. Comprovat ${caEl(checked)}.`,
    es: `Hora y lugar, de la convocatoria del Ayuntamiento de la semana de cada encendido; quién encendió las luces, de la nota de esa misma tarde. El primer anuncio, en octubre, decía 18:30 en 2023 y en 2025. Comprobado el ${checked}.`,
    en: `Time and place from the City Council's press call in the week of each switch-on; who switched them on from its note that evening. The first announcement, in October, said 18:30 in 2023 and 2025. Checked on ${checked}.`,
  }[locale];
  return table(caption, headers, rows, note);
}

function switchOnFact(locale: Locale, facts: Announcements): string {
  const a = facts.lightsSwitchOn;
  if (a) return when(a, locale).replace(/^el /, "");
  const past = dayDate(PAST.lights2025.switchOn, locale);
  return {
    ca: `Encara no s'ha anunciat (el 2025: ${past}, a les 18:00 al passeig de Gràcia)`,
    es: `Aún no se ha anunciado (en 2025: ${past}, a las 18:00 en el paseo de Gràcia)`,
    en: `Not announced yet (2025: ${past}, 18:00 on Passeig de Gràcia)`,
  }[locale];
}

function switchOnSection(locale: Locale, facts: Announcements): string {
  const a = facts.lightsSwitchOn;
  const p24 = PAST.lights2024;
  const p25 = PAST.lights2025;
  if (a) {
    return {
      ca: `L'encesa és ${when(a, "ca")}, segons l'[anunci de l'Ajuntament](${a.url}). Les tres anteriors van ser aquestes:`,
      es: `El encendido es ${when(a, "es")}, según el [anuncio del Ayuntamiento](${a.url}). Los tres anteriores fueron estos:`,
      en: `The switch-on is on ${when(a, "en")}, according to the [City Council's announcement](${a.url}). The three before were these:`,
    }[locale];
  }
  return {
    ca: `Encara no. L'Ajuntament fixa la data i l'anuncia a la seva sala de premsa: el ${dateYear(p24.announced, "ca")} va anunciar l'encesa ${caDel(dateYear(p24.switchOn, "ca"))}, i el ${dateYear(p25.announced, "ca")}, la ${caDel(dayDate(p25.switchOn, "ca"))}, amb un espectacle al passeig de Gràcia. A ${dateYear(ANNOUNCEMENTS_CHECKED, "ca")} no ha publicat cap data per a enguany. Aquestes van ser les tres últimes enceses:`,
    es: `Todavía no. El Ayuntamiento fija la fecha y la anuncia en su sala de prensa: el ${dateYear(p24.announced, "es")} anunció el encendido del ${dateYear(p24.switchOn, "es")}, y el ${dateYear(p25.announced, "es")}, el del ${dayDate(p25.switchOn, "es")}, con un espectáculo en el paseo de Gràcia. A ${dateYear(ANNOUNCEMENTS_CHECKED, "es")} no ha publicado ninguna fecha para este año. Estos fueron los tres últimos encendidos:`,
    en: `Not yet. The City Council sets the date and announces it in its press room: on ${dateYear(p24.announced, "en")} it announced a switch-on on ${dateYear(p24.switchOn, "en")}, and on ${dateYear(p25.announced, "en")} one on ${dayDate(p25.switchOn, "en")}, with a show on Passeig de Gràcia. As of ${dateYear(ANNOUNCEMENTS_CHECKED, "en")} it has published no date for this year. These were the last three switch-ons:`,
  }[locale];
}

function pessebreSentence(locale: Locale, facts: Announcements): string {
  const a = facts.pessebre;
  const s = PAST.pessebre2025;
  if (a) {
    const range = a.until ? span(a.date, a.until, locale) : when(a, locale);
    return {
      ca: `**El 2026 es podrà visitar ${range}**, segons l'[Ajuntament](${a.url}).`,
      es: `**En 2026 se podrá visitar ${range}**, según el [Ayuntamiento](${a.url}).`,
      en: `**In 2026 it is open ${range}**, according to the [City Council](${a.url}).`,
    }[locale];
  }
  return {
    ca: `Les dates del 2026 encara no s'han anunciat. El 2025 es va poder visitar ${span(s.from, s.to, "ca")} de 2026, de franc i sense reserva: de dilluns a divendres d'11:00 a 14:00 i de 16:00 a 20:00, els caps de setmana d'11:00 a 20:00, el 26 de desembre d'11:00 a 16:00, i tancat el 25 de desembre i l'1 de gener.`,
    es: `Las fechas de 2026 aún no se han anunciado. En 2025 se pudo visitar ${span(s.from, s.to, "es")} de 2026, gratis y sin reserva: de lunes a viernes de 11:00 a 14:00 y de 16:00 a 20:00, los fines de semana de 11:00 a 20:00, el 26 de diciembre de 11:00 a 16:00, y cerrado el 25 de diciembre y el 1 de enero.`,
    en: `The 2026 dates have not been announced. In 2025 it was open from ${span(s.from, s.to, "en")} 2026, free and without booking: Monday to Friday 11:00 to 14:00 and 16:00 to 20:00, weekends 11:00 to 20:00, 26 December 11:00 to 16:00, and closed on 25 December and 1 January.`,
  }[locale];
}

function santJaumeSentence(locale: Locale, facts: Announcements): string {
  const a = facts.santJaume;
  const s = PAST.santJaume2025;
  if (a) {
    const range = a.until ? span(a.date, a.until, locale) : when(a, locale);
    return {
      ca: `A la plaça, l'Ajuntament i la Generalitat tornen a projectar un espectacle de llum sobre les façanes institucionals ${range} ([anunci](${a.url})).`,
      es: `En la plaza, el Ayuntamiento y la Generalitat vuelven a proyectar un espectáculo de luz sobre las fachadas institucionales ${range} ([anuncio](${a.url})).`,
      en: `Out in the square, the City Council and the Generalitat project a light show on the institutional façades again, ${range} ([announcement](${a.url})).`,
    }[locale];
  }
  return {
    ca: `A la plaça, l'Ajuntament i la Generalitat van projectar una intervenció de llum conjunta sobre les façanes institucionals ${span(s.from, s.to, "ca")} de 2026 (la temporada 2025-26), de 18:30 a 22:00 i fins a les 23:00 els caps de setmana. Per al 2026 tampoc no hi ha dates.`,
    es: `En la plaza, el Ayuntamiento y la Generalitat proyectaron una intervención de luz conjunta sobre las fachadas institucionales ${span(s.from, s.to, "es")} de 2026 (la temporada 2025-26), de 18:30 a 22:00 y hasta las 23:00 los fines de semana. Para 2026 tampoco hay fechas.`,
    en: `Out in the square, the City Council and the Generalitat projected a joint light show on the institutional façades from ${span(s.from, s.to, "en")} 2026 (the 2025-26 season), from 18:30 to 22:00 and until 23:00 at weekends. There are no 2026 dates for it either.`,
  }[locale];
}

/**
 * The link to the lights page (4 Nov 2026, group `llums-nadal-links`): the
 * switch-on in Barcelona and the towns, with each council's 2026 date. Body
 * only; no date in it, so the guards on this page are untouched.
 */
export function lightsPageSentence(locale: Locale): string {
  const n = LIGHTS_TOWNS.length;
  return {
    ca: `L'encesa de llums de Nadal de ${n} municipis més, com Girona, Tarragona, Lleida, Reus o Sabadell, amb la data del 2026 quan l'ajuntament ja l'ha publicada, és a ${b2link("christmasLights", "ca", "l'encesa de llums de Nadal 2026 a Barcelona i Catalunya")}.`,
    es: `El encendido de luces de Navidad de ${n} municipios más, como Girona, Tarragona, Lleida, Reus o Sabadell, con la fecha de 2026 cuando el ayuntamiento ya la ha publicado, está en ${b2link("christmasLights", "es", "el encendido de luces de Navidad 2026 en Barcelona y Cataluña")}.`,
    en: `The Christmas lights switch-on in ${n} other Catalan towns, such as Girona, Tarragona, Lleida, Reus and Sabadell, with each council's 2026 date once it is published, is in ${b2link("christmasLights", "en", "our guide to the 2026 Christmas lights switch-on")}.`,
  }[locale];
}

/** The link to the Three Kings parade page that ends the cavalcada sentence. */
function reisLink(locale: Locale): string {
  return {
    ca: ` L'horari, el recorregut i les cavalcades d'altres ciutats, a ${b2link("reis", "ca", "la Cavalcada de Reis 2027")}.`,
    es: ` El horario, el recorrido y las cabalgatas de otras ciudades, en ${b2link("reis", "es", "la Cabalgata de Reyes 2027")}.`,
    en: ` Times, route and the parades in other towns: ${b2link("reis", "en", "the 2027 Three Kings parade")}.`,
  }[locale];
}

/** `link` false: the page already links the Reis guide elsewhere (Christmas in Barcelona does it from its season calendar). */
export function cavalcadaSentence(locale: Locale, facts: Announcements, link = true): string {
  const more = link ? reisLink(locale) : "";
  const a = facts.cavalcada;
  if (a) {
    return {
      ca: `La **Cavalcada de Reis** del 2027 és ${when(a, "ca")}, segons l'[Ajuntament](${a.url}).`,
      es: `La **Cabalgata de Reyes** de 2027 es ${when(a, "es")}, según el [Ayuntamiento](${a.url}).`,
      en: `The 2027 **Three Kings parade** (Cavalcada de Reis) is on ${when(a, "en")}, according to the [City Council](${a.url}).`,
    }[locale] + more;
  }
  const p = PAST.programme2025.published;
  const r = PAST.cavalcada2026.route;
  return {
    ca: `La **Cavalcada de Reis** és el vespre del 5 de gener, vigília del festiu del 6; l'Ajuntament en publica l'horari i el recorregut les setmanes abans (per a la del 2026, el programa el ${dateYear(p, "ca")} i el recorregut complet el ${dateYear(r, "ca")}).`,
    es: `La **Cabalgata de Reyes** es la tarde-noche del 5 de enero, víspera del festivo del 6; el Ayuntamiento publica su horario y su recorrido las semanas antes (para la de 2026, el programa el ${dateYear(p, "es")} y el recorrido completo el ${dateYear(r, "es")}).`,
    en: `The **Three Kings parade** (Cavalcada de Reis) is on the evening of 5 January, the eve of the 6 January holiday; the City Council publishes its times and route in the weeks before (for the 2026 parade, the programme on ${dateYear(p, "en")} and the full route on ${dateYear(r, "en")}).`,
  }[locale] + more;
}

function switchOnAnswer(locale: Locale, facts: Announcements): string {
  const a = facts.lightsSwitchOn;
  if (a) {
    return {
      ca: `L'Ajuntament ha anunciat l'encesa per ${caAl(dayDate(a.date, "ca"))}${a.time ? ` a les ${a.time}` : ""}. ${a.until ? `Els llums estaran encesos fins ${caAl(dateYear(a.until, "ca"))}.` : "Els llums s'hi queden durant les festes; l'any passat, fins al 6 de gener."}`,
      es: `El Ayuntamiento ha anunciado el encendido para el ${dayDate(a.date, "es")}${a.time ? ` a las ${a.time}` : ""}. ${a.until ? `Las luces estarán encendidas hasta el ${dateYear(a.until, "es")}.` : "Las luces se quedan durante las fiestas; el año pasado, hasta el 6 de enero."}`,
      en: `The City Council has announced the switch-on for ${dayDate(a.date, "en")}${a.time ? ` at ${a.time}` : ""}. ${a.until ? `The lights stay on until ${dateYear(a.until, "en")}.` : "The lights stay up over the holidays; last year, until 6 January."}`,
    }[locale];
  }
  return {
    ca: `Encara no s'ha anunciat (${CHECKED.ca}). El 2025 l'Ajuntament va anunciar la data el 16 d'octubre i va encendre els llums el ${dayDate(PAST.lights2025.switchOn, "ca")} a les 18:00 al passeig de Gràcia; el 2024, el ${dayDate(PAST.lights2024.switchOn, "ca")}, i el 2023, el ${dayDate(PAST.lights2023.switchOn, "ca")}, també a les 18:00 i al passeig de Gràcia.`,
    es: `Aún no se ha anunciado (${CHECKED.es}). En 2025 el Ayuntamiento anunció la fecha el 16 de octubre y encendió las luces el ${dayDate(PAST.lights2025.switchOn, "es")} a las 18:00 en el paseo de Gràcia; en 2024, el ${dayDate(PAST.lights2024.switchOn, "es")}, y en 2023, el ${dayDate(PAST.lights2023.switchOn, "es")}, también a las 18:00 y en el paseo de Gràcia.`,
    en: `It has not been announced yet (${CHECKED.en}). In 2025 the City Council announced the date on 16 October and the switch-on was on ${dayDate(PAST.lights2025.switchOn, "en")} at 18:00 on Passeig de Gràcia; in 2024 it was on ${dayDate(PAST.lights2024.switchOn, "en")} and in 2023 on ${dayDate(PAST.lights2023.switchOn, "en")}, also at 18:00 on Passeig de Gràcia.`,
  }[locale];
}

/* -------------------------------------------------------------------------- */
/* Tables                                                                     */
/* -------------------------------------------------------------------------- */

const VERIFIED_DAY: Record<Locale, string> = {
  ca: dateYear(FESTIVE_VERIFIED, "ca"),
  es: dateYear(FESTIVE_VERIFIED, "es"),
  en: dateYear(FESTIVE_VERIFIED, "en"),
};

export function metroTable(locale: Locale, days?: readonly string[]) {
  const caption = { ca: "El metro de Barcelona per Nadal i Cap d'Any (2026-27)", es: "El metro de Barcelona en Navidad y Año Nuevo (2026-27)", en: "Barcelona metro over Christmas and New Year (2026-27)" }[locale];
  const headers = { ca: ["Dia", "Tipus de dia", "Metro"], es: ["Día", "Tipo de día", "Metro"], en: ["Day", "Type of day", "Metro"] }[locale];
  const note = {
    ca: `Segons l'horari general de TMB (comprovat ${caEl(VERIFIED_DAY.ca)}): mitjanit; les 2:00 els divendres i vigílies de festiu; tota la nit els dissabtes i el 31 de desembre; les 23:00 el 24 de desembre. TMB confirma l'horari de Nadal al desembre (el 2025, el dia 23).`,
    es: `Según el horario general de TMB (comprobado el ${VERIFIED_DAY.es}): medianoche; las 2:00 los viernes y vísperas de festivo; toda la noche los sábados y el 31 de diciembre; las 23:00 el 24 de diciembre. TMB confirma el horario de Navidad en diciembre (en 2025, el día 23).`,
    en: `From TMB's standing timetable (checked ${VERIFIED_DAY.en}): midnight; 2:00 on Fridays and nights before holidays; all night on Saturdays and 31 December; 23:00 on 24 December. TMB confirms its Christmas hours in December (on the 23rd in 2025).`,
  }[locale];
  return table(caption, headers, metroRows(locale, days), note);
}

function sightTable(locale: Locale) {
  const caption = { ca: "Grans visites durant les festes", es: "Grandes visitas durante las fiestas", en: "Big sights over the holidays" }[locale];
  const headers = { ca: ["Lloc", "El que diu la seva web oficial"], es: ["Lugar", "Lo que dice su web oficial"], en: ["Sight", "What its official page says"] }[locale];
  const note = {
    ca: `De la pàgina d'horaris de cada lloc, comprovada ${caEl(VERIFIED_DAY.ca)}. Poden canviar per actes especials: mira-ho el dia abans.`,
    es: `De la página de horarios de cada lugar, comprobada el ${VERIFIED_DAY.es}. Pueden cambiar por actos especiales: compruébalo el día antes.`,
    en: `From each sight's own opening-hours page, checked ${VERIFIED_DAY.en}. Hours can change for special events, so check the day before.`,
  }[locale];
  return table(caption, headers, sightRows(locale), note);
}

/* -------------------------------------------------------------------------- */
/* Body                                                                       */
/* -------------------------------------------------------------------------- */

const RELATED = ["newYear", "christmas", "shops", "hours", "workCalendar", "climate", "barcelonaHub"] as const;

/**
 * 27 Nov 2026 (batch 8M, Christmas hub): the city's season calendar
 * (christmas-calendar.ts) under the switch-on section, with the two big fairs
 * as the markets guide gives them. Its La Marató row carries the page's one
 * link to La Marató (the "More Christmas events" paragraph names it in bold),
 * and its Sant Esteve row links the holiday calendar, not the traditions
 * guide, which this page links once.
 */
const BCN_CALENDAR_FAIRS: CalendarFairs = { ...CALENDAR_FAIRS, sagrada: { start: SAGRADA_2026.start, end: SAGRADA_2026.end } };

export function buildChristmasBarcelonaBody(locale: Locale, facts: Announcements = ANNOUNCED_2026) {
  const holidaysFact = {
    ca: `Divendres ${dateYear(DAYS.christmas, "ca")} i dissabte 26 (Sant Esteve); divendres 1 i dimecres 6 de gener de 2027`,
    es: `Viernes ${dateYear(DAYS.christmas, "es")} y sábado 26 (San Esteban); viernes 1 y miércoles 6 de enero de 2027`,
    en: `Friday 25 and Saturday 26 December 2026 (Sant Esteve); Friday 1 and Wednesday 6 January 2027`,
  }[locale];
  const pessebreFact = facts.pessebre
    ? (facts.pessebre.until ? span(facts.pessebre.date, facts.pessebre.until, locale) : when(facts.pessebre, locale))
    : { ca: `Dates del 2026 pendents (el 2025: ${span(PAST.pessebre2025.from, PAST.pessebre2025.to, "ca")})`, es: `Fechas de 2026 pendientes (en 2025: ${span(PAST.pessebre2025.from, PAST.pessebre2025.to, "es")})`, en: `2026 dates not announced (2025: ${span(PAST.pessebre2025.from, PAST.pessebre2025.to, "en")})` }[locale];

  if (locale === "ca") {
    return [
      lead(lightsLead("ca", facts)),
      keyFacts("El Nadal del 2026, d'un cop d'ull", [
        { label: "Encesa de llums", value: switchOnFact("ca", facts) },
        { label: "Festius", value: holidaysFact },
        { label: "Botigues", value: "Tancades el 25 i 26 de desembre i l'1 i el 6 de gener, excepte les exemptes (forns, botigues de conveniència, botigues petites...). A Barcelona poden obrir els diumenges 6, 13, 20 i 27 de desembre i el dimarts 8." },
        { label: "Metro", value: "Fins a les 23:00 el 24 de desembre; tota la nit el 31 de desembre, segons l'horari de TMB." },
        { label: "Pessebre de l'Ajuntament", value: pessebreFact },
      ]),
      callout(
        "info",
        "Com tractem les dates",
        "Només hi posem una data del 2026 quan l'Ajuntament o TMB l'han publicada. Les del 2025 sempre porten l'any al costat. L'Ajuntament diu que el seu web de Nadal (barcelona.cat/nadal) s'actualitzarà cap al novembre del 2026; aquí afegim cada data el dia que és oficial.",
      ),
      ...h2("Quan és l'encesa dels llums de Nadal de Barcelona 2026?", switchOnSection("ca", facts)),
      historyTable("ca"),
      ...paras(
        `El 2025 els llums van estar encesos fins ${caAl(dateYear(PAST.lights2025.until, "ca"))}, ${lightingHours2025("ca")}.`,
        lightsPageSentence("ca"),
      ),
      ...christmasCalendar("ca", "barcelona", BCN_CALENDAR_FAIRS, facts.lightsSwitchOn),
      ...h2(
        "Llums de Nadal de Barcelona 2026: quins carrers",
        `L'Ajuntament va presentar el pla del 2026 el 9 de juliol: **${LIGHTS_PLAN_2026.km} quilòmetres de carrers i places amb llums**${planKmNote("ca")} a tots els districtes, amb els eixos i les associacions de comerciants, i un pressupost d'uns 4,6 milions d'euros, més del 65% pagat amb ${b2link("touristTax", "ca", "l'impost turístic")}.`,
      ),
      list(
        "**Llums d'autor:** tornen a la Via Laietana, la plaça de Catalunya, el carrer d'Aragó, la Gran Via de les Corts Catalanes i el passeig de Sant Joan, i arriben a dos llocs nous, la Rambla de Prim i el passeig de Maragall.",
        "**Carrers del centre:** l'Ajuntament torna a il·luminar la ronda de Sant Pere, el carrer de Balmes, la plaça d'Urquinaona, la Rambla i l'avinguda del Paral·lel, que per primer cop tindrà llums de punta a punta.",
        "**El Galet**, el llum de Nadal dissenyat per Ramon Bigas, torna a tretze mercats municipals i a la plaça de Sant Miquel.",
        "**Fonts:** més d'una cinquantena tindran il·luminació de Nadal, entre elles les de la plaça de la Mercè, la plaça de Karl Marx, el llac de la Nova Icària, la plaça de Francesc Macià i la cascada de la Ciutadella.",
      ),
      ...paras(
        "El web de Nadal de l'Ajuntament hi afegirà un mapa amb les rutes de llums. L'Ajuntament també recorda que el 2026 Barcelona és capital europea del Nadal.",
      ),
      ...h2(
        "Plaça de Sant Jaume: el pessebre i l'espectacle de llum",
        "El pessebre tradicional de la ciutat ara és a dins: el 2024 i el 2025 l'Associació de Pessebristes de Barcelona el va muntar a l'Ajuntament, a les cotxeres (el pati de Carruatges) que donen a la plaça de Sant Jaume, després de diverses edicions al Museu Frederic Marès. El del 2025 recreava paisatges de muntanya catalans.",
        pessebreSentence("ca", facts),
        santJaumeSentence("ca", facts),
        `Si t'agraden els pessebres, el Monestir de Pedralbes hi va exposar diorames del Naixement i dels Reis fins ${caAl(dateYear(PAST.pedralbes2025Until, "ca"))}.`,
      ),
      ...h2(
        "Mercats de Nadal: Fira de Santa Llúcia i Sagrada Família",
        `Les dues grans fires de Nadal de Barcelona són la de Santa Llúcia, davant de la Catedral, i la de la Sagrada Família. Les dates, el que s'hi ven i la resta de mercats de Catalunya són a ${b2link("christmas", "ca", "la guia de mercats de Nadal")}, que actualitzem quan els organitzadors les publiquen.`,
        `Les fires de Nadal amb data oficial de la resta de Catalunya, poble a poble, són a [fires de Nadal per municipi](${fairsHubPath("ca")}).`,
      ),
      ...h2(
        "Més activitats de Nadal a la ciutat",
        `El programa del 2025, publicat el ${dateYear(PAST.programme2025.published, "ca")}, incloïa el Barcelona Festival de Nadal (${PAST.festival2025.shows} funcions d'arts de carrer a la plaça de Catalunya, ${span(PAST.festival2025.from, PAST.festival2025.to, "ca")} de 2025) i el Concert de Nadal de l'Orfeó Català al pla de la Seu (${dateYear(PAST.concert2025, "ca")}). El programa del 2026-27 ja és al [web de Nadal de l'Ajuntament](https://www.barcelona.cat/nadal/ca) (consultat el 4 de desembre de 2026).`,
        `A mitjan desembre també hi ha **La Marató de 3Cat**, el programa solidari de TV3, que el 2026 es dedica a les malalties neurodegeneratives i neuromusculars; és el diumenge després del ${b2link("decemberBridge", "ca", "pont de desembre")}.`,
        `Tot el que passa a la ciutat aquest mes, dia a dia (concerts, festius, botigues i metro), és a ${b2link("barcelonaDecember", "ca", "què fer a Barcelona al desembre")}.`,
      ),
      ...h2(
        "Què obre a Barcelona el dia de Nadal?",
        "Una part. **El 25 de desembre (divendres, el 2026) i el 26, Sant Esteve (dissabte), són festius a tot Catalunya**, igual que l'1 i el 6 de gener de 2027 (divendres i dimecres). A l'Aran, el 26 de desembre és feiner: el substitueix la Festa d'Aran, el 17 de juny.",
        `Aquests quatre dies, la llei catalana de comerç obliga a tancar les botigues amb horari general. Poden obrir, perquè en queden excloses, els forns i pastisseries, les floristeries, les botigues de conveniència, les farmàcies, les botigues de dins de les estacions i les de fins a 300 m² d'alimentació o de petites i mitjanes empreses. Abans de Nadal, a Barcelona les botigues poden obrir els diumenges 6, 13, 20 i 27 de desembre i el dimarts 8: ho detallem a ${b2link("shops", "ca", "quins diumenges obren les botigues a Barcelona i a Catalunya")}.`,
      ),
      sightTable("ca"),
      ...paras(
        `El museu del Barça, al Spotify Camp Nou, tanca el 25 de desembre i l'1 de gener i la resta de dies obre de 10:00 a 18:00 (${b2link("campnou", "ca", "preu i horari de la visita al Camp Nou")}). Els preus de la Sagrada Família, el Park Güell i la Casa Batlló són a ${b2link("monuments", "ca", "la guia d'entrades")}.`,
      ),
      ...h2(
        "Metro i autobusos per Nadal i Cap d'Any",
        "El metro funciona tots els dies de festes. Aquesta taula aplica l'horari general de TMB a cada dia:",
      ),
      metroTable("ca"),
      ...paras(
        "**Autobusos:** el 24 de desembre els autobusos de TMB fan l'última sortida des de la parada d'origen a les 22:00, «com cada any», segons TMB el 2025. Per a la temporada 2025-26, TMB va avisar que el Barcelona Bus Turístic no circularia el dia de Nadal ni el d'Any Nou.",
        `Per als autobusos nocturns i el detall de cada nit, mira ${b2link("hours", "ca", "l'horari del metro i del NitBus")}. La nit de Cap d'Any, el metro no tanca: l'espectacle, els accessos i les estacions són a ${b2link("newYear", "ca", "la guia de Cap d'Any a Barcelona")}. Per moure't aquests dies, ${b2link("transport", "ca", "quina targeta surt a compte: T-casual, T-dia o Hola Barcelona")}.`,
        `Si hi vas en cotxe: el diumenge, fora de la platja, la zona blava i la verda no es paguen; el dissabte, la blava del centre sí. Preus i horaris a ${b2link("parking", "ca", "zona blava i verda de Barcelona")}.`,
      ),
      ...h2(
        "Tradicions de Nadal, en breu",
        "**El tió.** Segons la guia de tradicions de l'Ajuntament, el tió és un tronc que la mainada comença a alimentar per la Immaculada, el 8 de desembre, i que per Nadal, tapat amb una manta, se li pega amb un bastó cantant «Caga tió» perquè cagui torrons, llaminadures i algun regalet.",
        "**Nadal i Sant Esteve.** El 25 és el gran dinar familiar, amb l'escudella de galets i, per postres, torrons i neules. El 26, Sant Esteve, és un altre festiu a Catalunya per tornar-se a reunir, sovint amb l'altra branca de la família, al voltant dels canelons.",
        "**El pessebre i el caganer.** Els pessebres es fan amb suro, molsa i fusta, i a Catalunya hi ha un caganer amagat: una figura que porta bona sort.",
        "**Els Pastorets.** Una obra de teatre que barreja el Naixement amb la baralla entre àngels i dimonis; per Nadal se'n fan per tot arreu.",
        "**El cava.** L'escumós dels brindis de Nadal es fa pel mètode tradicional, amb una segona fermentació a l'ampolla i com a mínim nou mesos de criança amb les lies; segons la DO Cava, el seu origen és al Penedès, sobretot a Sant Sadurní d'Anoia i els voltants.",
        `**La loteria de Nadal.** El sorteig de l'Estat, el 22 de desembre, obre les festes (els premis i com es cobren, al calendari de dalt). La de la Generalitat, ${b2link("grossa", "ca", "La Grossa de Cap d'Any")}, se sorteja el 31 de desembre.`,
        "**Els Innocents.** El 28 de desembre és el dia de les bromes: vigila que no et pengin una llufa a l'esquena.",
        `Com es fa cagar el tió pas a pas, on s'amaga el caganer i què es menja per Nadal i per Sant Esteve ho expliquem a ${b2link("christmasTraditions", "ca", "la guia de tradicions de Nadal a Catalunya")}.`,
      ),
      ...h2(
        "El temps i les escapades al desembre",
        `Les mitjanes del desembre (temperatures, pluja i hores de sol, de l'AEMET) són a ${weatherMonthLink("ca", 11, "el temps a Barcelona al desembre")}. Excursions d'un dia que funcionen a l'hivern: ${b2link("montserratFree", "ca", "Montserrat per lliure")}, ${b2link("girona", "ca", "Girona en tren")}, ${b2link("sitges", "ca", "Sitges")} o ${b2link("figueres", "ca", "Figueres i el Museu Dalí")}. Si busques neu, ${b2link("nuria", "ca", "la Vall de Núria")}, ${b2link("snow", "ca", "on veure neu sense esquiar")} i ${b2link("ski", "ca", "les estacions d'esquí")}.`,
      ),
      ...h2(
        "Cap d'Any i Reis",
        `La nit del 31 de desembre, la gran cita és l'espectacle gratuït de Cap d'Any de la ciutat: com va anar el 2024 i el 2025 i què s'ha anunciat per a enguany ho expliquem a ${b2link("newYear", "ca", "la guia de Cap d'Any a Barcelona")}.`,
        cavalcadaSentence("ca", facts, false),
      ),
      faq([
        { question: "Quan s'encenen els llums de Nadal de Barcelona el 2026?", answer: switchOnAnswer("ca", facts) },
        { question: "A quina hora és l'encesa de llums de Barcelona?", answer: timeAnswer("ca", facts) },
        { question: "On es fa l'encesa de llums de Nadal de Barcelona?", answer: placeAnswer("ca", facts) },
        { question: "Qui encén els llums de Nadal de Barcelona?", answer: whoAnswer("ca", facts) },
        {
          question: "Què obre a Barcelona el dia de Nadal?",
          answer: "El 25 de desembre és festiu: la majoria de botigues tanquen per llei, però hi poden obrir els forns, les botigues de conveniència i les botigues petites; el metro funciona i alguns monuments obren amb horari reduït, com la Sagrada Família, de 9:00 a 14:00. El MNAC, la Pedrera i el Museu Picasso tanquen.",
        },
        {
          question: "Obren les botigues el 26 de desembre a Barcelona?",
          answer: "La majoria no: Sant Esteve és festiu a Catalunya i la llei obliga a tancar les botigues amb horari general, com el 25 de desembre i l'1 i el 6 de gener. Les botigues excloses (forns, conveniència, botigues de fins a 300 m²...) sí que poden obrir.",
        },
        {
          question: "On és el pessebre de la plaça de Sant Jaume?",
          answer: `A dins de l'Ajuntament, a les cotxeres que donen a la plaça de Sant Jaume, on l'Associació de Pessebristes de Barcelona el va muntar el 2024 i el 2025. ${facts.pessebre ? pessebreSentence("ca", facts).replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") : `El 2025 es va poder visitar ${span(PAST.pessebre2025.from, PAST.pessebre2025.to, "ca")} de 2026, de franc. Les dates del 2026 encara no s'han anunciat.`}`,
        },
        {
          question: "Funciona el metro el dia de Nadal?",
          answer: "Sí. Segons l'horari general de TMB, el divendres 25 de desembre de 2026 obre a les 5:00 i tanca a les 2:00, perquè l'endemà és festiu; el 24 de desembre tanca a les 23:00. TMB confirma l'horari de Nadal al desembre.",
        },
        ...calendarFaq("ca", "barcelona"),
      ]),
      ...paras(verifiedLine("ca", FESTIVE_VERIFIED)),
      ...b2Related([...RELATED], "ca"),
    ];
  }

  if (locale === "es") {
    return [
      lead(lightsLead("es", facts)),
      keyFacts("La Navidad de 2026, de un vistazo", [
        { label: "Encendido de luces", value: switchOnFact("es", facts) },
        { label: "Festivos", value: holidaysFact },
        { label: "Tiendas", value: "Cerradas el 25 y 26 de diciembre y el 1 y 6 de enero, salvo las exentas (panaderías, tiendas de conveniencia, tiendas pequeñas...). En Barcelona pueden abrir los domingos 6, 13, 20 y 27 de diciembre y el martes 8." },
        { label: "Metro", value: "Hasta las 23:00 el 24 de diciembre; toda la noche el 31 de diciembre, según el horario de TMB." },
        { label: "Belén del Ayuntamiento", value: pessebreFact },
      ]),
      callout(
        "info",
        "Cómo tratamos las fechas",
        "Solo ponemos una fecha de 2026 cuando el Ayuntamiento o TMB la han publicado. Las de 2025 siempre llevan el año al lado. El Ayuntamiento dice que su web de Navidad (barcelona.cat/nadal) se actualizará hacia noviembre de 2026; aquí añadimos cada fecha el día que es oficial.",
      ),
      ...h2("¿Cuándo es el encendido de las luces de Navidad de Barcelona 2026?", switchOnSection("es", facts)),
      historyTable("es"),
      ...paras(
        `En 2025 las luces estuvieron encendidas hasta el ${dateYear(PAST.lights2025.until, "es")}, ${lightingHours2025("es")}.`,
        lightsPageSentence("es"),
      ),
      ...christmasCalendar("es", "barcelona", BCN_CALENDAR_FAIRS, facts.lightsSwitchOn),
      ...h2(
        "Luces de Navidad de Barcelona 2026: qué calles",
        `El Ayuntamiento presentó el plan de 2026 el 9 de julio: **${LIGHTS_PLAN_2026.km} kilómetros de calles y plazas con luces**${planKmNote("es")} en todos los distritos, junto con los ejes y asociaciones de comerciantes, y un presupuesto de unos 4,6 millones de euros, más del 65% pagado con ${b2link("touristTax", "es", "la tasa turística")}.`,
      ),
      list(
        "**Luces de autor:** vuelven a la Via Laietana, la plaza de Catalunya, la calle Aragó, la Gran Via de les Corts Catalanes y el paseo de Sant Joan, y llegan a dos sitios nuevos, la Rambla de Prim y el paseo de Maragall.",
        "**Calles del centro:** el Ayuntamiento vuelve a iluminar la ronda de Sant Pere, la calle Balmes, la plaza Urquinaona, la Rambla y la avenida del Paral·lel, que por primera vez tendrá luces de punta a punta.",
        "**El Galet**, la lámpara navideña diseñada por Ramon Bigas, vuelve a trece mercados municipales y a la plaza de Sant Miquel.",
        "**Fuentes:** más de cincuenta tendrán iluminación navideña, entre ellas las de la plaza de la Mercè, la plaza de Karl Marx, el lago de la Nova Icària, la plaza de Francesc Macià y la cascada de la Ciutadella.",
      ),
      ...paras(
        "La web de Navidad del Ayuntamiento añadirá un mapa con las rutas de luces. El Ayuntamiento también recuerda que en 2026 Barcelona es capital europea de la Navidad.",
      ),
      ...h2(
        "Plaza de Sant Jaume: el belén y el espectáculo de luz",
        "El belén tradicional de la ciudad ahora está dentro: en 2024 y 2025 la Associació de Pessebristes de Barcelona lo montó en el Ayuntamiento, en las cocheras (el patio de Carruajes) que dan a la plaza de Sant Jaume, después de varias ediciones en el Museu Frederic Marès. El de 2025 recreaba paisajes de montaña catalanes.",
        pessebreSentence("es", facts),
        santJaumeSentence("es", facts),
        `Si te gustan los belenes, el Monasterio de Pedralbes expuso dioramas del Nacimiento y de los Reyes hasta el ${dateYear(PAST.pedralbes2025Until, "es")}.`,
      ),
      ...h2(
        "Mercados de Navidad: Fira de Santa Llúcia y Sagrada Família",
        `Las dos grandes ferias de Navidad de Barcelona son la de Santa Llúcia, frente a la Catedral, y la de la Sagrada Família. Las fechas, lo que se vende y el resto de mercados de Cataluña están en ${b2link("christmas", "es", "la guía de mercados de Navidad")}, que actualizamos cuando los organizadores las publican.`,
        `Las ferias de Navidad con fecha oficial del resto de Cataluña, pueblo a pueblo, están en [ferias de Navidad por municipio](${fairsHubPath("es")}).`,
      ),
      ...h2(
        "Más actos de Navidad en la ciudad",
        `El programa de 2025, publicado el ${dateYear(PAST.programme2025.published, "es")}, incluía el Barcelona Festival de Nadal (${PAST.festival2025.shows} funciones de artes de calle en la plaza de Catalunya, ${span(PAST.festival2025.from, PAST.festival2025.to, "es")} de 2025) y el Concierto de Navidad del Orfeó Català en el pla de la Seu (${dateYear(PAST.concert2025, "es")}). El programa de 2026-27 ya está en la [web de Navidad del Ayuntamiento](https://www.barcelona.cat/nadal/es) (consultada el 4 de diciembre de 2026).`,
        `A mediados de diciembre también está **La Marató de 3Cat**, el programa solidario de TV3, que en 2026 se dedica a las enfermedades neurodegenerativas y neuromusculares; es el domingo después del ${b2link("decemberBridge", "es", "puente de diciembre")}.`,
        `Todo lo que pasa en la ciudad este mes, día a día (conciertos, festivos, tiendas y metro), está en ${b2link("barcelonaDecember", "es", "qué hacer en Barcelona en diciembre")}.`,
      ),
      ...h2(
        "¿Qué abre en Barcelona el día de Navidad?",
        "Una parte. **El 25 de diciembre (viernes, en 2026) y el 26, San Esteban (sábado), son festivos en toda Cataluña**, igual que el 1 y el 6 de enero de 2027 (viernes y miércoles). En Arán, el 26 de diciembre es laborable: lo sustituye la Fiesta de Arán, el 17 de junio.",
        `Esos cuatro días, la ley catalana de comercio obliga a cerrar a las tiendas con horario general. Pueden abrir, porque quedan excluidas, las panaderías y pastelerías, las floristerías, las tiendas de conveniencia, las farmacias, las tiendas del interior de las estaciones y las de hasta 300 m² de alimentación o de pequeñas y medianas empresas. Antes de Navidad, en Barcelona las tiendas pueden abrir los domingos 6, 13, 20 y 27 de diciembre y el martes 8: lo detallamos en ${b2link("shops", "es", "qué domingos abren las tiendas en Barcelona y en Cataluña")}.`,
      ),
      sightTable("es"),
      ...paras(
        `El museo del Barça, en el Spotify Camp Nou, cierra el 25 de diciembre y el 1 de enero y el resto de días abre de 10:00 a 18:00 (${b2link("campnou", "es", "precio y horario del museo del Barça")}). Los precios de la Sagrada Familia, el Park Güell y la Casa Batlló están en ${b2link("monuments", "es", "la guía de entradas")}.`,
      ),
      ...h2(
        "Metro y autobuses en Navidad y Año Nuevo",
        "El metro funciona todos los días de fiesta. Esta tabla aplica el horario general de TMB a cada día:",
      ),
      metroTable("es"),
      ...paras(
        "**Autobuses:** el 24 de diciembre los autobuses de TMB hacen la última salida desde la parada de origen a las 22:00, «como cada año», según TMB en 2025. Para la temporada 2025-26, TMB avisó de que el Barcelona Bus Turístic no circularía el día de Navidad ni el de Año Nuevo.",
        `Para los autobuses nocturnos y el detalle de cada noche, mira ${b2link("hours", "es", "el horario del metro y del NitBus")}. En Nochevieja el metro no cierra: el espectáculo, los accesos y las estaciones están en ${b2link("newYear", "es", "la guía de Nochevieja en Barcelona")}. Para moverte estos días, ${b2link("transport", "es", "qué tarjeta compensa: T-casual, T-dia o Hola Barcelona")}.`,
        `Si vas en coche: el domingo, fuera de la playa, la zona azul y la verde no se pagan; el sábado, la azul del centro sí. Precios y horarios en ${b2link("parking", "es", "zona azul y verde de Barcelona")}.`,
      ),
      ...h2(
        "Tradiciones de Navidad en Cataluña, en breve",
        "**El tió.** Según la guía de tradiciones del Ayuntamiento, el tió es un tronco al que los niños empiezan a alimentar por la Inmaculada, el 8 de diciembre, y al que en Navidad, tapado con una manta, se golpea con un bastón cantando «Caga tió» para que «cague» turrones, golosinas y algún regalito.",
        "**Navidad y San Esteban.** El 25 es la gran comida familiar, con escudella de galets (una sopa con pasta en forma de caracola grande) y, de postre, turrones y neules. El 26, Sant Esteve, es otro festivo en Cataluña para volver a reunirse, a menudo con la otra rama de la familia, alrededor de los canelones.",
        "**El belén y el caganer.** Los belenes se hacen con corcho, musgo y madera, y en Cataluña llevan un caganer escondido: una figura que da buena suerte.",
        "**Els Pastorets.** Una obra de teatro que mezcla el Nacimiento con la lucha entre ángeles y demonios; en Navidad se representa por todas partes.",
        "**El cava.** El espumoso de los brindis navideños se elabora por el método tradicional, con una segunda fermentación en la botella y al menos nueve meses de crianza con sus lías; según la DO Cava, su origen está en el Penedès, sobre todo en Sant Sadurní d'Anoia y alrededores.",
        `**La Lotería de Navidad.** El sorteo del Estado, el 22 de diciembre, abre las fiestas (los premios y cómo se cobran, en el calendario de arriba). La de la Generalitat, ${b2link("grossa", "es", "La Grossa de Cap d'Any")}, se sortea el 31 de diciembre.`,
        "**Los Inocentes.** El 28 de diciembre es el día de las bromas: en Cataluña, cuidado con que no te cuelguen una llufa (un monigote de papel) en la espalda.",
        `Cómo se hace cagar el tió paso a paso, dónde se esconde el caganer y qué se come en Navidad y San Esteban lo contamos en ${b2link("christmasTraditions", "es", "la guía de tradiciones de Navidad en Cataluña")}.`,
      ),
      ...h2(
        "El tiempo y las excursiones en diciembre",
        `Las medias de diciembre (temperaturas, lluvia y horas de sol, de la AEMET) están en ${weatherMonthLink("es", 11, "el tiempo en Barcelona en diciembre")}. Excursiones de un día que funcionan en invierno: ${b2link("montserratFree", "es", "Montserrat por libre")}, ${b2link("girona", "es", "Girona en tren")}, ${b2link("sitges", "es", "Sitges")} o ${b2link("figueres", "es", "Figueres y el Museo Dalí")}. Si buscas nieve, ${b2link("nuria", "es", "la Vall de Núria")}, ${b2link("snow", "es", "dónde ver nieve sin esquiar")} y ${b2link("ski", "es", "las estaciones de esquí")}.`,
      ),
      ...h2(
        "Nochevieja y Reyes",
        `La noche del 31 de diciembre, la gran cita es el espectáculo gratuito de fin de año de la ciudad: cómo fue en 2024 y 2025 y qué se ha anunciado para este año lo contamos en ${b2link("newYear", "es", "la guía de Nochevieja en Barcelona")}.`,
        cavalcadaSentence("es", facts, false),
      ),
      faq([
        { question: "¿Cuándo se encienden las luces de Navidad de Barcelona en 2026?", answer: switchOnAnswer("es", facts) },
        { question: "¿A qué hora es el encendido de luces de Barcelona?", answer: timeAnswer("es", facts) },
        { question: "¿Dónde es el encendido de las luces de Navidad de Barcelona?", answer: placeAnswer("es", facts) },
        { question: "¿Quién enciende las luces de Navidad de Barcelona?", answer: whoAnswer("es", facts) },
        {
          question: "¿Qué abre en Barcelona el día de Navidad?",
          answer: "El 25 de diciembre es festivo: la mayoría de tiendas cierran por ley, pero pueden abrir las panaderías, las tiendas de conveniencia y las tiendas pequeñas; el metro funciona y algunos monumentos abren con horario reducido, como la Sagrada Familia, de 9:00 a 14:00. El MNAC, La Pedrera y el Museu Picasso cierran.",
        },
        {
          question: "¿Abren las tiendas el 26 de diciembre en Barcelona?",
          answer: "La mayoría no: San Esteban es festivo en Cataluña y la ley obliga a cerrar a las tiendas con horario general, igual que el 25 de diciembre y el 1 y el 6 de enero. Las tiendas excluidas (panaderías, conveniencia, tiendas de hasta 300 m²...) sí pueden abrir.",
        },
        {
          question: "¿Dónde está el belén de la plaza de Sant Jaume?",
          answer: `Dentro del Ayuntamiento, en las cocheras que dan a la plaza de Sant Jaume, donde la Associació de Pessebristes de Barcelona lo montó en 2024 y 2025. ${facts.pessebre ? pessebreSentence("es", facts).replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") : `En 2025 se pudo visitar ${span(PAST.pessebre2025.from, PAST.pessebre2025.to, "es")} de 2026, gratis. Las fechas de 2026 aún no se han anunciado.`}`,
        },
        {
          question: "¿Funciona el metro el día de Navidad?",
          answer: "Sí. Según el horario general de TMB, el viernes 25 de diciembre de 2026 abre a las 5:00 y cierra a las 2:00, porque el día siguiente es festivo; el 24 de diciembre cierra a las 23:00. TMB confirma el horario de Navidad en diciembre.",
        },
        ...calendarFaq("es", "barcelona"),
      ]),
      ...paras(verifiedLine("es", FESTIVE_VERIFIED)),
      ...b2Related([...RELATED], "es"),
    ];
  }

  return [
    lead(lightsLead("en", facts)),
    keyFacts("Christmas 2026 at a glance", [
      { label: "Lights switch-on", value: switchOnFact("en", facts) },
      { label: "Public holidays", value: holidaysFact },
      { label: "Shops", value: "Closed on 25 and 26 December and 1 and 6 January, except exempt ones (bakeries, convenience stores, small shops...). In Barcelona they may open on Sundays 6, 13, 20 and 27 December and on Tuesday 8 December." },
      { label: "Metro", value: "Until 23:00 on 24 December; all night on 31 December, according to TMB's timetable." },
      { label: "City Hall nativity scene", value: pessebreFact },
    ]),
    callout(
      "info",
      "How we handle dates",
      "We give a 2026 date only once the City Council or TMB has published it. Dates from 2025 always carry their year. The City Council says its Christmas website (barcelona.cat/nadal) will be updated around November 2026; we add each date the day it becomes official.",
    ),
    ...h2("When are the Barcelona Christmas lights switched on in 2026?", switchOnSection("en", facts)),
    historyTable("en"),
    ...paras(
      `In 2025 the lights stayed on until ${dateYear(PAST.lights2025.until, "en")}, ${lightingHours2025("en")}.`,
      lightsPageSentence("en"),
    ),
    ...christmasCalendar("en", "barcelona", BCN_CALENDAR_FAIRS, facts.lightsSwitchOn),
    ...h2(
      "Barcelona Christmas lights 2026: which streets",
      `The City Council presented its 2026 plan on 9 July: **${LIGHTS_PLAN_2026.km} km of streets and squares with lights**${planKmNote("en")} in every district, together with the local shopkeepers' associations, on a budget of about €4.6 million, more than 65% of it paid from ${b2link("touristTax", "en", "the tourist tax")}.`,
    ),
    list(
      "**Designer lights** return to Via Laietana, Plaça de Catalunya, Carrer d'Aragó, Gran Via de les Corts Catalanes and Passeig de Sant Joan, and reach two new places: Rambla de Prim and Passeig de Maragall.",
      "**Central streets:** the City Council again lights Ronda de Sant Pere, Carrer de Balmes, Plaça d'Urquinaona, La Rambla and Avinguda del Paral·lel, which is lit along its whole length for the first time.",
      "**The Galet**, the Christmas lamp designed by Ramon Bigas, comes back to thirteen municipal markets and to Plaça de Sant Miquel.",
      "**Fountains:** more than fifty get Christmas lighting, among them those on Plaça de la Mercè, Plaça de Karl Marx, the Nova Icària lake, Plaça de Francesc Macià and the Ciutadella cascade.",
    ),
    ...paras(
      "The City Council's Christmas website will add a map of light routes. The council also points out that 2026 is the year Barcelona is European Capital of Christmas.",
    ),
    ...h2(
      "Plaça de Sant Jaume: the nativity scene and the light show",
      "Barcelona's traditional nativity scene has moved indoors: in 2024 and 2025 the Associació de Pessebristes de Barcelona built it inside City Hall, in the coach house (Pati de Carruatges) that opens onto Plaça de Sant Jaume, after several editions at the Museu Frederic Marès. The 2025 one recreated Catalan mountain landscapes.",
      pessebreSentence("en", facts),
      santJaumeSentence("en", facts),
      `If you like nativity scenes, Pedralbes Monastery showed dioramas of the Nativity and the Three Kings until ${dateYear(PAST.pedralbes2025Until, "en")}.`,
    ),
    ...h2(
      "Christmas markets: Fira de Santa Llúcia and Sagrada Família",
      `Barcelona's two big Christmas fairs are the Fira de Santa Llúcia, in front of the Cathedral, and the Sagrada Família fair. Their dates, what they sell and the other markets in Catalonia are in ${b2link("christmas", "en", "our Christmas markets guide")}, which we update as the organisers publish them.`,
      `The Christmas markets elsewhere in Catalonia with official dates, town by town, are in [Christmas markets by town](${fairsHubPath("en")}).`,
    ),
    ...h2(
      "More Christmas events in the city",
      `The 2025 programme, published on ${dateYear(PAST.programme2025.published, "en")}, included the Barcelona Festival de Nadal (${PAST.festival2025.shows} street-arts performances of theatre, dance, circus and music on Plaça de Catalunya, ${span(PAST.festival2025.from, PAST.festival2025.to, "en")} 2025) and the city's Christmas concert by the Orfeó Català on the Pla de la Seu (${dateYear(PAST.concert2025, "en")}). The 2026-27 programme is now on the [City Council's Christmas website](https://www.barcelona.cat/nadal/en) (checked on 4 December 2026).`,
      `Mid-December also brings **La Marató de 3Cat**, TV3's charity telethon, which in 2026 is for neurodegenerative and neuromuscular diseases; it is on the Sunday after the ${b2link("decemberBridge", "en", "December long weekend")}.`,
      `Everything else on in the city that month, day by day (concerts, holidays, shops and the metro), is in ${b2link("barcelonaDecember", "en", "Barcelona in December")}.`,
    ),
    ...h2(
      "Is Barcelona open on Christmas Day?",
      "Partly. **25 December (a Friday in 2026) and 26 December, Sant Esteve (a Saturday), are both public holidays across Catalonia**, as are 1 and 6 January 2027 (Friday and Wednesday). In Aran, 26 December is a working day: the Festa d'Aran on 17 June replaces it.",
      `On those four days Catalan retail law keeps shops on the general timetable closed. Exempt, and so free to open, are bakeries and cake shops, florists, convenience stores, pharmacies, shops inside stations, and shops of up to 300 m² that sell everyday food or are run by small and medium-sized businesses. Before Christmas, shops in Barcelona may open on Sundays 6, 13, 20 and 27 December and on Tuesday 8 December: details in ${b2link("shops", "en", "which Sundays shops open in Barcelona and Catalonia")}.`,
    ),
    sightTable("en"),
    ...paras(
      `The Barça museum at Spotify Camp Nou is closed on 25 December and 1 January and opens 10:00 to 18:00 on the other days (${b2link("campnou", "en", "Camp Nou tour prices and hours")}). Sagrada Família, Park Güell and Casa Batlló prices are in ${b2link("monuments", "en", "our tickets guide")}.`,
    ),
    ...h2(
      "Metro and buses at Christmas and New Year",
      "The metro runs on every day of the holidays. This table applies TMB's standing timetable to each day:",
    ),
    metroTable("en"),
    ...paras(
      "**Buses:** on 24 December TMB buses make their last departures from the first stop at 22:00, \"as every year\", TMB said in 2025. For the 2025-26 season TMB said the Barcelona Bus Turístic would not run on Christmas Day or New Year's Day.",
      `For night buses and each night's details, see ${b2link("hours", "en", "Barcelona metro hours and night buses")}. On New Year's Eve the metro does not close: the show, the entry points and the nearest stations are in ${b2link("newYear", "en", "New Year's Eve in Barcelona")}. To get around those days, see ${b2link("transport", "en", "which pass is worth it: T-casual, T-dia or Hola Barcelona")}.`,
    ),
    ...h2(
      "Catalan Christmas traditions, briefly",
      "**The tió.** According to the City Council's guide to Christmas traditions, the tió is a log that children start \"feeding\" on 8 December, the Immaculada, and that at Christmas, covered with a blanket, they beat with a stick while singing \"Caga tió\" so that it \"poos\" turrón, sweets and small presents.",
      "**Christmas Day and Sant Esteve.** The 25th is the big family lunch, with escudella de galets (a broth with large pasta shells) and turrón and neules (rolled wafers) for dessert. The 26th, Sant Esteve, is a second public holiday in Catalonia for getting together again, often with the other side of the family, over canelons.",
      "**The pessebre and the caganer.** Nativity scenes are built with cork, moss and wood, and in Catalonia they hide a caganer, a squatting figure that brings good luck.",
      "**Els Pastorets.** A Christmas play that mixes the Nativity with a fight between angels and devils; theatres of every size put it on.",
      "**Cava.** The sparkling wine of Christmas toasts is made by the traditional method, with a second fermentation in the bottle and at least nine months on its lees; according to the DO Cava, its origins are in the Penedès, especially around Sant Sadurní d'Anoia.",
      `**The Christmas Lottery.** The Spanish state's draw on 22 December opens the season (prizes and how to claim: see the calendar above). The Catalan government's own lottery, ${b2link("grossa", "en", "La Grossa de Cap d'Any")}, is drawn on 31 December.`,
      "**Innocents' Day.** 28 December is the day for practical jokes: in Catalonia, check your back for a llufa, a paper cut-out pinned on without you noticing.",
      `How to make the tió poo step by step, where the caganer hides and what Catalans eat on Christmas Day and Sant Esteve are in ${b2link("christmasTraditions", "en", "our guide to Catalan Christmas traditions")}.`,
    ),
    ...h2(
      "Weather and day trips in December",
      `December's averages (temperature, rain and sunshine, from AEMET) are in ${weatherMonthLink("en", 11, "Barcelona weather in December")}. Day trips that work in winter: ${b2link("montserratFree", "en", "Montserrat by cable car or rack railway")}, ${b2link("girona", "en", "Girona by train")}, ${b2link("sitges", "en", "Sitges")} or ${b2link("figueres", "en", "Figueres and the Dalí Museum")}. For snow, ${b2link("nuria", "en", "Vall de Núria")}, ${b2link("snow", "en", "where to see snow without skiing")} and ${b2link("ski", "en", "Catalonia's ski resorts")}.`,
    ),
    ...h2(
      "New Year's Eve and the Three Kings",
      `On 31 December the big event is the city's free New Year's Eve show: how it ran in 2024 and 2025 and what has been announced for this year are in ${b2link("newYear", "en", "New Year's Eve in Barcelona")}.`,
      cavalcadaSentence("en", facts, false),
    ),
    faq([
      { question: "When are the Christmas lights switched on in Barcelona in 2026?", answer: switchOnAnswer("en", facts) },
      { question: "What time is the Barcelona Christmas lights switch-on?", answer: timeAnswer("en", facts) },
      { question: "Where is the Barcelona Christmas lights switch-on?", answer: placeAnswer("en", facts) },
      { question: "Who switches on Barcelona's Christmas lights?", answer: whoAnswer("en", facts) },
      {
        question: "Is Barcelona open on Christmas Day?",
        answer: "Partly. 25 December is a public holiday: most shops are closed by law, but bakeries, convenience stores and small shops may open, the metro runs, and some sights open for shorter hours, such as the Sagrada Família, 9:00 to 14:00. MNAC, La Pedrera and the Museu Picasso are closed.",
      },
      {
        question: "Are shops open on 26 December in Barcelona?",
        answer: "Most are not: Sant Esteve is a public holiday in Catalonia and the law keeps shops on the general timetable closed, as on 25 December and 1 and 6 January. Exempt shops (bakeries, convenience stores, shops up to 300 m²...) may open.",
      },
      {
        question: "Where is the nativity scene in Plaça Sant Jaume?",
        answer: `Inside City Hall, in the coach house that opens onto Plaça de Sant Jaume, where the Associació de Pessebristes de Barcelona built it in 2024 and 2025. ${facts.pessebre ? pessebreSentence("en", facts).replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") : `In 2025 it was open from ${span(PAST.pessebre2025.from, PAST.pessebre2025.to, "en")} 2026, free. The 2026 dates have not been announced.`}`,
      },
      {
        question: "Does the metro run on Christmas Day in Barcelona?",
        answer: "Yes. By TMB's standing timetable it opens at 5:00 on Friday 25 December 2026 and closes at 2:00, because the next day is a holiday; on 24 December it closes at 23:00. TMB confirms its Christmas hours in December.",
      },
      ...calendarFaq("en", "barcelona"),
    ]),
    ...paras(verifiedLine("en", FESTIVE_VERIFIED)),
    ...b2Related([...RELATED], "en"),
  ];
}

export const CHRISTMAS_BARCELONA: B2Article = {
  key: "christmasBarcelona",
  entryKey: "guide-christmas-in-barcelona",
  categoryKey: "festivals",
  sources: SOURCES,
  // Reused from the manifest, not a new photograph (see the header comment).
  heroKey: "botigues-llums-nadal-barcelona",
  // Same alt and caption as SHOPS: media rows are keyed by file, so
  // different wording here would overwrite that page's on every publish.
  heroAlt: SHOPS.heroAlt,
  heroCaption: SHOPS.heroCaption,
  verifiedAt: FESTIVE_VERIFIED,
  publishedAt: "2026-10-25T12:00:00+02:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [
      locale,
      {
        ...CHRISTMAS_BARCELONA_META[locale],
        seoTitle: christmasBarcelonaTitle(locale),
        seoDescription: christmasBarcelonaDescription(locale),
        blocks: buildChristmasBarcelonaBody(locale),
      },
    ]),
  ) as B2Article["editions"],
};
