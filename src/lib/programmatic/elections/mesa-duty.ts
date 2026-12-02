/**
 * "Mesa electoral a <town>": what someone drawn for a 29N polling table in
 * this municipality needs this week, and where their excuse goes.
 *
 * Demand (Search Console, 2-3 Nov 2026): "mesa electoral 29n <town>" is the
 * fastest-rising election query family, landing on these town pages
 * (docs/SEO_EXPERIMENTS.md, 4 Nov 2026). Body only: the titles and
 * descriptions changed on 3 Nov are in a measurement window.
 *
 * The facts are the mesa guide's (`MESA_29N` in content/batch02/mesa.ts:
 * draw 31 Oct-4 Nov, notice by 7 Nov, 7 days to file an excuse, Cl@ve
 * platform, 75 EUR, five hours off on Monday 30 Nov), imported, not repeated;
 * re-read on 4 Nov 2026 on Interior's 29N mesa pages.
 *
 * Where the excuse goes: the Junta Electoral de Zona (LOREG art. 27.3). LOREG
 * art. 8.3 puts each JEZ "en las localidades cabeza de los partidos judiciales
 * aludidos en el apartado 6", and art. 8.6 says those are "los de las
 * Elecciones Locales de 1979" (BOE consolidated text, read 4 Nov 2026), not
 * today's judicial districts. So the page names the JEZ first and, for the
 * 200 towns whose current judicial district is another one (Sant Boi, el Prat,
 * Santa Coloma de Gramenet, Mollet...), says why the two differ.
 *
 * Data: `jez.json`, written by `scripts/elections-jez.py` on 4 Nov 2026 from
 * the Generalitat's register of local authorities (dataset vevv-8fvw,
 * PARTIT_ELECTORAL and PARTIT_JUDICIAL, refreshed that day), the Departament
 * de Justícia's municipality -> judicial district datasets (772x-hgsh,
 * 95tc-3cti; 22 Sep 2021, all 947 agree with the register) and the Junta
 * Electoral Central's "Junta Electoral de Zona que corresponde a cada
 * municipio" (all 947 agree; the JEC lists the Valls zone under a blank name
 * and calls the Aran one "Vielha", both checked by the script). Address and
 * telephone of each JEZ: the JEC's "Directorio de Juntas Electorales de
 * Zona" for Catalonia, printed as the JEC writes them (one malformed
 * ten-digit Lleida number dropped). Only this town's row reaches the page.
 *
 * Remove or rewrite after polling day: a test fails from 1 Dec 2026.
 */

import { MESA_29N, MESA_SOURCES } from "@/lib/content/batch02/mesa";
import { B2_TITLES, b2href } from "@/lib/content/batch02/shared";
import { shortDate } from "@/lib/content/holidays/calendar";
import type { Locale } from "@/lib/i18n/config";

import RAW from "./jez.json" with { type: "json" };
import { capitalised } from "./names";
import { inCa, ofCa, placeName } from "./pages";
import { SNAPSHOT } from "./snapshot";
import type { Municipality } from "./types";
import { caAl, caEl } from "@/lib/programmatic/holidays/format";

export interface JezSource {
  name: string;
  publisher: string;
  url: string;
  sha256: string;
}
export interface JezBoard {
  /** INE code of the seat municipality. */
  seat: string;
  /** As the JEC directory writes it. */
  address: string;
  /** Nine digits, as the JEC directory lists them. */
  phones: string[];
}
export interface JezSnapshot {
  readAt: string;
  sources: Record<"towns" | "justice" | "jec" | "directory", JezSource>;
  boards: JezBoard[];
  /** Seat (INE code) of each current judicial district. */
  districts: string[];
  /** INE code -> [index in `boards`, index in `districts`]. */
  towns: Record<string, [number, number]>;
}

export const JEZ = RAW as unknown as JezSnapshot;

/** The date this section's facts were last checked (Interior, JEC, LOREG, the datasets). */
export const MESA_DUTY_CHECKED = "2026-11-04";

/** The last Madrid day the section renders (the held stage covers 29 and 30 Nov, the day of the five hours off). */
export const MESA_DUTY_UNTIL = "2026-11-30";

/**
 * 1 Dec 2026 (worker 20C): the section is about 29N and polling day is over, so it leaves the town pages from the
 * first instant after MESA_DUTY_UNTIL (Tue 1 Dec 00:00 Madrid, CET). `buildMesaDuty` returns null from then on for a
 * render clock, which also drops the mesa key fact and the mesa FAQ (model.ts). The page renders with the server clock
 * and regenerates every 5 minutes, so no deploy is needed for the cut; callers without a clock keep the first copy
 * (tests). The mesa guide (mesa.ts, publish group `mesa`) is separate and untouched.
 */
export const MESA_GONE_FROM = new Date(`${MESA_DUTY_UNTIL}T23:59:59.999+01:00`).getTime() + 1;

const byCode = new Map(SNAPSHOT.municipalities.map((m) => [m.code, m]));

export interface TownJez {
  board: JezBoard;
  /** The seat municipality of the JEZ and of today's judicial district. */
  boardSeat: Municipality;
  districtSeat: Municipality;
}

export function jezFor(code: string): TownJez | null {
  const row = JEZ.towns[code];
  if (!row) return null;
  const board = JEZ.boards[row[0]];
  const boardSeat = board ? byCode.get(board.seat) : undefined;
  const districtSeat = byCode.get(JEZ.districts[row[1]] ?? "");
  if (!board || !boardSeat || !districtSeat) return null;
  return { board, boardSeat, districtSeat };
}

/** "936932900" -> "936 932 900". */
export const phoneDisplay = (digits: string) => digits.replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3");

export interface MesaDutyModel {
  title: string;
  /** md */
  intro: string;
  /** Notice and excuse (md values), shown before the JEZ row. */
  rows: { label: string; value: string }[];
  /** Allowance and time off (md), shown after it. */
  pay: { label: string; value: string };
  board: {
    label: string;
    /** "Junta Electoral de Zona de Terrassa": plain text. */
    name: string;
    address: string;
    phones: { display: string; href: string }[];
    phoneLabel: string;
    /** Why this JEZ: the judicial district, and the 1979 map where it differs. Plain text. */
    note: string;
    /** Directory credit, plain text. */
    credit: string;
  };
  /** md: link to the mesa guide. */
  guide: string;
  /** md */
  source: string;
  fact: { label: string; value: string };
  faq: { question: string; answer: string };
}

type Case = "seat" | "same" | "elsewhere";

interface Words {
  title: (place: string) => string;
  intro: (place: string, board: string) => string;
  rows: { label: string; value: string }[];
  pay: { label: string; value: string };
  boardLabel: string;
  boardName: (seat: string) => string;
  phoneLabel: string;
  note: (c: Case, place: string, district: string, board: string, townIsDistrictSeat: boolean) => string;
  credit: string;
  guide: (href: string, title: string) => string;
  source: (date: string, l: SourceLinks) => string;
  factLabel: string;
  faqQuestion: (place: string) => string;
  faqAnswer: (board: string, address: string) => string;
}

const d = (iso: string, locale: Locale) => shortDate(iso, locale);
const F = MESA_29N;
const sourceUrl = (needle: string): string => {
  const url = MESA_SOURCES.find((s) => s.url.includes(needle))?.url;
  if (!url) throw new Error(`mesa guide source ${needle} not found`);
  return url;
};
/** Interior's 29N page on excuses and the LOREG, both already sources of the mesa guide. */
const EXCUSES_URL = sourceUrl("impedimentos-y-excusas");
const LOREG_URL = sourceUrl("BOE-A-1985-11672");

interface SourceLinks {
  interior: string;
  loreg: string;
  jec: string;
  directory: string;
  towns: string;
}

/** The day of the month the latest notices arrive: "si te la lliuren el dia 7". */
const NOTICE_DAY = Number(F.noticeBy.slice(8, 10));

const WORDS: Record<Locale, Words> = {
  ca: {
    title: (place) => `Mesa electoral ${inCa(place)}`,
    intro: (place, board) =>
      `L'Ajuntament ${ofCa(place)} ja ha sortejat els membres de les meses del 29N: el termini acabava el ${d(F.drawTo, "ca")}. Si t'ha tocat, t'ho ha de notificar com a molt tard el **${d(F.noticeBy, "ca")}**, i des d'aquell dia tens **${F.excuseDays} dies** per excusar-te davant la **Junta Electoral de Zona ${ofCa(board)}**.`,
    rows: [
      {
        label: "Notificació",
        value: `És l'única manera de saber-ho: no es publica cap llista. Arriba com a molt tard el **${d(F.noticeBy, "ca")}**, amb el manual d'instruccions, i si arriba més tard el nomenament continua sent vàlid.`,
      },
      {
        label: "Excusa",
        value: `**${F.excuseDays} dies** des de la notificació (fins ${caAl(d(F.lastExcuseDay, "ca"))} si te la lliuren el dia ${NOTICE_DAY}), amb una causa justificada i documentada: en línia amb Cl@ve a la [plataforma d'excuses](${F.excuseApp}) o en paper a la Junta. A partir dels ${F.declineFrom} anys pots renunciar-hi en el mateix termini.`,
      },
    ],
    pay: {
      label: "Dieta i feina",
      value: `**${F.allowanceEur} €** per la jornada. Permís retribuït de jornada completa el diumenge si per a tu és laborable, i **${F.dayAfterHoursOff} hores menys** de feina el **dilluns ${d(F.dayAfter, "ca")}**.`,
    },
    boardLabel: "On s'entrega",
    boardName: (seat) => `Junta Electoral de Zona ${ofCa(seat)}`,
    phoneLabel: "Telèfon",
    note: (c, place, district, board, townIsDistrictSeat) => {
      const Place = capitalised(place);
      if (c === "seat") return `${Place} és el cap del seu partit judicial i la seu de la Junta Electoral de Zona (LOREG, art. 8).`;
      if (c === "same") return `${Place} és del partit judicial ${ofCa(district)}, i la Junta Electoral de Zona té la seu al cap del partit (LOREG, art. 8).`;
      const now = townIsDistrictSeat ? `${Place} és avui cap del seu propi partit judicial` : `${Place} és avui del partit judicial ${ofCa(district)}`;
      return `${now}, però a les eleccions compten els partits judicials de les eleccions locals del 1979 (LOREG, art. 8): per això la seva Junta Electoral de Zona és la ${ofCa(board)}.`;
    },
    credit: "Adreça i telèfon: directori de la Junta Electoral Central.",
    guide: (href, title) => `Les causes d'excusa acceptades, què passa si no hi vas i quan es cobra: [${title}](${href}).`,
    source: (date, l) =>
      `Fonts: [Ministeri de l'Interior](${l.interior}) (web del 29N), [LOREG](${l.loreg}) (art. 8, 27 i 28), Junta Electoral Central ([junta de cada municipi](${l.jec}) i [directori](${l.directory})) i [registre d'ens locals](${l.towns}) de la Generalitat. Comprovat ${caEl(date)}.`,
    factLabel: "Excuses de mesa (29N)",
    faqQuestion: (place) => `Si m'ha tocat mesa el 29N ${inCa(place)}, on presento l'excusa?`,
    faqAnswer: (board, address) =>
      `A la Junta Electoral de Zona ${ofCa(board)}, dins dels ${F.excuseDays} dies següents a la notificació, que arriba com a molt tard el ${d(F.noticeBy, "ca")}. L'adreça de la Junta és ${address}. També la pots presentar en línia amb Cl@ve a la plataforma d'excuses del Ministeri de l'Interior. La dieta és de ${F.allowanceEur} € i el dilluns ${d(F.dayAfter, "ca")} tens ${F.dayAfterHoursOff} hores menys de feina.`,
  },
  es: {
    title: (place) => `Mesa electoral en ${place}`,
    intro: (place, board) =>
      `El Ayuntamiento de ${place} ya ha sorteado a los miembros de las mesas del 29N: el plazo acababa el ${d(F.drawTo, "es")}. Si te ha tocado, te lo tienen que notificar como muy tarde el **${d(F.noticeBy, "es")}**, y desde ese día tienes **${F.excuseDays} días** para excusarte ante la **Junta Electoral de Zona de ${board}**.`,
    rows: [
      {
        label: "Notificación",
        value: `Es la única forma de saberlo: no se publica ninguna lista. Llega como muy tarde el **${d(F.noticeBy, "es")}**, con el manual de instrucciones, y si llega más tarde el nombramiento sigue siendo válido.`,
      },
      {
        label: "Excusa",
        value: `**${F.excuseDays} días** desde la notificación (hasta el ${d(F.lastExcuseDay, "es")} si te la entregan el día ${NOTICE_DAY}), con una causa justificada y documentada: en línea con Cl@ve en la [plataforma de excusas](${F.excuseApp}) o en papel en la Junta. A partir de los ${F.declineFrom} años puedes renunciar en el mismo plazo.`,
      },
    ],
    pay: {
      label: "Dieta y trabajo",
      value: `**${F.allowanceEur} €** por la jornada. Permiso retribuido de jornada completa el domingo si para ti es laborable, y **${F.dayAfterHoursOff} horas menos** de trabajo el **lunes ${d(F.dayAfter, "es")}**.`,
    },
    boardLabel: "Dónde se entrega",
    boardName: (seat) => `Junta Electoral de Zona de ${seat}`,
    phoneLabel: "Teléfono",
    note: (c, place, district, board, townIsDistrictSeat) => {
      if (c === "seat") return `${place} es cabeza de su partido judicial y sede de la Junta Electoral de Zona (LOREG, art. 8).`;
      if (c === "same") return `${place} pertenece al partido judicial de ${district}, y la Junta Electoral de Zona tiene su sede en la cabeza del partido (LOREG, art. 8).`;
      const now = townIsDistrictSeat ? `${place} es hoy cabeza de su propio partido judicial` : `${place} pertenece hoy al partido judicial de ${district}`;
      return `${now}, pero en las elecciones cuentan los partidos judiciales de las elecciones locales de 1979 (LOREG, art. 8): por eso su Junta Electoral de Zona es la de ${board}.`;
    },
    credit: "Dirección y teléfono: directorio de la Junta Electoral Central.",
    guide: (href, title) => `Las causas de excusa aceptadas, qué pasa si no vas y cuándo se cobra: [${title}](${href}).`,
    source: (date, l) =>
      `Fuentes: [Ministerio del Interior](${l.interior}) (web del 29N), [LOREG](${l.loreg}) (arts. 8, 27 y 28), Junta Electoral Central ([junta de cada municipio](${l.jec}) y [directorio](${l.directory})) y [registro de entes locales](${l.towns}) de la Generalitat. Comprobado el ${date}.`,
    factLabel: "Excusas de mesa (29N)",
    faqQuestion: (place) => `Si me ha tocado mesa el 29N en ${place}, ¿dónde presento la excusa?`,
    faqAnswer: (board, address) =>
      `Ante la Junta Electoral de Zona de ${board}, en los ${F.excuseDays} días siguientes a la notificación, que llega como muy tarde el ${d(F.noticeBy, "es")}. La dirección de la Junta es ${address}. También puedes presentarla en línea con Cl@ve en la plataforma de excusas del Ministerio del Interior. La dieta es de ${F.allowanceEur} € y el lunes ${d(F.dayAfter, "es")} tienes ${F.dayAfterHoursOff} horas menos de trabajo.`,
  },
  en: {
    title: (place) => `Polling-station duty (mesa electoral) in ${place}`,
    intro: (place, board) =>
      `The town council of ${place} has already drawn the members of the 29 November polling tables: the deadline was ${d(F.drawTo, "en")}. If you were picked, you must be notified by **${d(F.noticeBy, "en")}** at the latest, and from that day you have **${F.excuseDays} days** to ask the **Junta Electoral de Zona de ${board}** (the zone electoral board) to excuse you.`,
    rows: [
      {
        label: "Notice",
        value: `It is the only way to find out: no list is published. It arrives by **${d(F.noticeBy, "en")}** at the latest, with the instruction manual, and a notice that arrives later is still valid.`,
      },
      {
        label: "Excuse",
        value: `**${F.excuseDays} days** from the notice (to ${d(F.lastExcuseDay, "en")} if it reaches you on ${d(F.noticeBy, "en")}), with a justified, documented reason: online with Cl@ve through the [excuse platform](${F.excuseApp}) (in Spanish) or on paper at the board. From age ${F.declineFrom} you can simply decline within the same seven days.`,
      },
    ],
    pay: {
      label: "Pay and time off",
      value: `**€${F.allowanceEur}** for the day. A full paid day off on Sunday if it is a working day for you, and **${F.dayAfterHoursOff} hours off** work on **Monday ${d(F.dayAfter, "en")}**.`,
    },
    boardLabel: "Where to file",
    boardName: (seat) => `Junta Electoral de Zona de ${seat}`,
    phoneLabel: "Telephone",
    note: (c, place, district, board, townIsDistrictSeat) => {
      if (c === "seat") return `${place} is the head town of its judicial district and the seat of the zone board (LOREG art. 8).`;
      if (c === "same") return `${place} belongs to the judicial district of ${district}, and the zone board sits in the district's head town (LOREG art. 8).`;
      const now = townIsDistrictSeat ? `${place} is now the head town of its own judicial district` : `${place} now belongs to the judicial district of ${district}`;
      return `${now}, but elections use the judicial districts of the 1979 local elections (LOREG art. 8), so its zone board is the one in ${board}.`;
    },
    credit: "Address and telephone: Central Electoral Board directory.",
    guide: (href, title) => `The accepted excuses, the penalty for not turning up and when the allowance is paid: [${title}](${href}).`,
    source: (date, l) =>
      `Sources: [Interior Ministry](${l.interior}) (29 November election website), [LOREG](${l.loreg}) (arts. 8, 27 and 28), Central Electoral Board ([board of each municipality](${l.jec}) and [directory](${l.directory})) and the Generalitat's [register of local authorities](${l.towns}). Checked on ${date}.`,
    factLabel: "Polling-duty excuses (29 Nov)",
    faqQuestion: (place) => `Drawn for polling-station duty in ${place} on 29 November: where do I file an excuse?`,
    faqAnswer: (board, address) =>
      `With the Junta Electoral de Zona de ${board}, within ${F.excuseDays} days of your notice, which arrives by ${d(F.noticeBy, "en")} at the latest. The board's address is ${address}. You can also file online with Cl@ve through the Interior Ministry's excuse platform. The allowance is €${F.allowanceEur}, and you get ${F.dayAfterHoursOff} hours off work on Monday ${d(F.dayAfter, "en")}.`,
  },
};

/**
 * What the section says once the ordinary excuse window is shut (25 Nov 2026,
 * docs/SEO_EXPERIMENTS.md, "25 Nov 2026 - 29N readiness"). The seven days run
 * from the notice, which arrived by 7 Nov, so nobody notified on time can still
 * file an ordinary excuse after 14 Nov (`F.lastExcuseDay`); what is left is
 * LOREG art. 27.4, read on the BOE consolidated text on 25 Nov 2026 (03:35 UTC):
 * "Si posteriormente cualquiera de los designados estuviera en imposibilidad de
 * acudir al desempeño de su cargo, debe comunicarlo a la Junta de Zona, al
 * menos setenta y dos horas antes del acto al que debiera concurrir, aportando
 * las justificaciones pertinentes. Si el impedimento sobreviene después de ese
 * plazo, el aviso a la Junta habrá de realizarse de manera inmediata y, en todo
 * caso, antes de la hora de constitución de la mesa." The mesa guide (mesa.ts)
 * prints the same rule with the same instant: 72 hours before 08:00 on Sunday
 * 29 Nov is Thursday 26 Nov, 08:00 Madrid.
 *
 *   early  before 15 Nov (and any caller that passes no clock): the original copy
 *   late   15 Nov to Thu 26 Nov 07:59: the 72-hour notice is still open
 *   last   from Thu 26 Nov 08:00: "immediately, and before the table is set up"
 *   held   from Sun 29 Nov 08:00 (Madrid) until the section goes (`MESA_DUTY_UNTIL`): past tense, the tables
 *          were set up; no instruction to anyone. LOREG art. 80.1, BOE consolidated text, read 25 Nov 2026:
 *          "El Presidente, los dos Vocales de cada Mesa Electoral y los respectivos suplentes ... se reúnen a las
 *          ocho horas del día fijado para la votación en el local correspondiente."
 */
export type MesaStage = "early" | "late" | "last" | "held";
type LateStage = "late" | "last";

/** First instant of the "late" stage: the end of the last ordinary excuse day (Madrid, CET). */
const LATE_FROM = new Date(`${F.lastExcuseDay}T23:59:59+01:00`);
/** 72 hours before 08:00 on polling day (Sun 29 Nov): Thu 26 Nov 08:00 Madrid (CET, UTC+1). */
export const MESA_72H = new Date("2026-11-26T08:00:00+01:00");
/** Sun 29 Nov 2026, 08:00 Madrid (CET, UTC+1): the members meet and the tables are set up (LOREG art. 80.1). */
export const MESA_HELD_FROM = new Date("2026-11-29T08:00:00+01:00");

export function mesaStage(now?: Date): MesaStage {
  if (!now) return "early";
  const t = now.getTime();
  if (Number.isNaN(t) || t <= LATE_FROM.getTime()) return "early";
  if (t >= MESA_HELD_FROM.getTime()) return "held";
  return t < MESA_72H.getTime() ? "late" : "last";
}

interface LateWords {
  intro: (place: string, board: string, stage: LateStage) => string;
  rows: (stage: LateStage) => { label: string; value: string }[];
  faqAnswer: (board: string, address: string, stage: LateStage) => string;
}

const LATE: Record<Locale, LateWords> = {
  ca: {
    intro: (place, board, stage) =>
      `L'Ajuntament ${ofCa(place)} ja ha sortejat els membres de les meses del 29N, i la notificació havia d'arribar com a molt tard el **${d(F.noticeBy, "ca")}**. El termini ordinari per excusar-se, **${F.excuseDays} dies** des de la notificació, va acabar com a molt tard el ${d(F.lastExcuseDay, "ca")}. ${
        stage === "late"
          ? `Si ara t'ho impedeix alguna cosa sobrevinguda, comunica-ho a la **Junta Electoral de Zona ${ofCa(board)}** almenys 72 hores abans de les 8.00 del diumenge, és a dir, **fins al dijous 26 de novembre a les 8.00**, amb justificants (LOREG, article 27.4).`
          : `El termini de 72 hores per comunicar un impediment sobrevingut va acabar el dijous 26 de novembre a les 8.00: ara cal avisar **de seguida** la **Junta Electoral de Zona ${ofCa(board)}** i, en tot cas, abans de l'hora de constitució de la mesa, les 8.00 del diumenge (LOREG, article 27.4).`
      }`,
    rows: (stage) => [
      {
        label: "Notificació",
        value: `És l'única manera de saber-ho: no es publica cap llista. Havia d'arribar com a molt tard el **${d(F.noticeBy, "ca")}**, amb el manual d'instruccions, i si arriba més tard el nomenament continua sent vàlid.`,
      },
      {
        label: stage === "late" ? "Impediment sobrevingut" : "Impediment d'última hora",
        value:
          (stage === "late"
            ? "Almenys **72 hores abans** de les 8.00 del dia de la votació (fins al **dijous 26 de novembre a les 8.00**), amb justificants."
            : "El termini de 72 hores va acabar el **dijous 26 de novembre a les 8.00**: ara, **de seguida** i **abans de l'hora de constitució de la mesa**.") +
          ` Si te'n van notificar més tard, els ${F.excuseDays} dies d'excusa es compten des de la notificació: en línia amb Cl@ve a la [plataforma d'excuses](${F.excuseApp}) o en paper a la Junta.`,
      },
    ],
    faqAnswer: (board, address, stage) =>
      `A la Junta Electoral de Zona ${ofCa(board)}. El termini ordinari d'excusa, ${F.excuseDays} dies des de la notificació, va acabar com a molt tard el ${d(F.lastExcuseDay, "ca")}; si ara et surt un impediment, ${
        stage === "late"
          ? "comunica-ho almenys 72 hores abans de les 8.00 del diumenge (fins al dijous 26 de novembre a les 8.00)"
          : "avisa de seguida i abans que es constitueixi la mesa, perquè el termini de 72 hores va acabar el dijous 26 a les 8.00"
      }, amb justificants. L'adreça de la Junta és ${address}. La dieta és de ${F.allowanceEur} € i el dilluns ${d(F.dayAfter, "ca")} tens ${F.dayAfterHoursOff} hores menys de feina.`,
  },
  es: {
    intro: (place, board, stage) =>
      `El Ayuntamiento de ${place} ya ha sorteado a los miembros de las mesas del 29N, y la notificación tenía que llegar como muy tarde el **${d(F.noticeBy, "es")}**. El plazo ordinario para excusarse, **${F.excuseDays} días** desde la notificación, terminó como muy tarde el ${d(F.lastExcuseDay, "es")}. ${
        stage === "late"
          ? `Si ahora te lo impide algo sobrevenido, comunícalo a la **Junta Electoral de Zona de ${board}** al menos 72 horas antes de las 8:00 del domingo, es decir, **hasta el jueves 26 de noviembre a las 8:00**, con justificantes (LOREG, artículo 27.4).`
          : `El plazo de 72 horas para comunicar un impedimento sobrevenido terminó el jueves 26 de noviembre a las 8:00: ahora hay que avisar **de inmediato** a la **Junta Electoral de Zona de ${board}** y, en todo caso, antes de la hora de constitución de la mesa, las 8:00 del domingo (LOREG, artículo 27.4).`
      }`,
    rows: (stage) => [
      {
        label: "Notificación",
        value: `Es la única forma de saberlo: no se publica ninguna lista. Tenía que llegar como muy tarde el **${d(F.noticeBy, "es")}**, con el manual de instrucciones, y si llega más tarde el nombramiento sigue siendo válido.`,
      },
      {
        label: stage === "late" ? "Impedimento sobrevenido" : "Impedimento de última hora",
        value:
          (stage === "late"
            ? "Al menos **72 horas antes** de las 8:00 del día de la votación (hasta el **jueves 26 de noviembre a las 8:00**), con justificantes."
            : "El plazo de 72 horas terminó el **jueves 26 de noviembre a las 8:00**: ahora, **de inmediato** y **antes de la hora de constitución de la mesa**.") +
          ` Si te la notificaron más tarde, los ${F.excuseDays} días de excusa cuentan desde la notificación: en línea con Cl@ve en la [plataforma de excusas](${F.excuseApp}) o en papel en la Junta.`,
      },
    ],
    faqAnswer: (board, address, stage) =>
      `Ante la Junta Electoral de Zona de ${board}. El plazo ordinario de excusa, ${F.excuseDays} días desde la notificación, terminó como muy tarde el ${d(F.lastExcuseDay, "es")}; si ahora te surge un impedimento, ${
        stage === "late"
          ? "comunícalo al menos 72 horas antes de las 8:00 del domingo (hasta el jueves 26 de noviembre a las 8:00)"
          : "avisa de inmediato y antes de que se constituya la mesa, porque el plazo de 72 horas terminó el jueves 26 a las 8:00"
      }, con justificantes. La dirección de la Junta es ${address}. La dieta es de ${F.allowanceEur} € y el lunes ${d(F.dayAfter, "es")} tienes ${F.dayAfterHoursOff} horas menos de trabajo.`,
  },
  en: {
    intro: (place, board, stage) =>
      `The town council of ${place} has already drawn the members of the 29 November polling tables, and the notice had to arrive by **${d(F.noticeBy, "en")}** at the latest. The ordinary window to ask for an excuse, **${F.excuseDays} days** from the notice, ended by ${d(F.lastExcuseDay, "en")} at the latest. ${
        stage === "late"
          ? `If something unforeseen now stops you, tell the **Junta Electoral de Zona de ${board}** at least 72 hours before 08:00 on Sunday, that is, **by Thursday 26 November at 08:00**, with proof (LOREG art. 27.4).`
          : `The 72-hour window to report an unforeseen impediment ended on Thursday 26 November at 08:00: now you must tell the **Junta Electoral de Zona de ${board}** **immediately** and, in any case, before the table is due to be set up, at 08:00 on Sunday (LOREG art. 27.4).`
      }`,
    rows: (stage) => [
      {
        label: "Notice",
        value: `It is the only way to find out: no list is published. It had to arrive by **${d(F.noticeBy, "en")}** at the latest, with the instruction manual, and a notice that arrives later is still valid.`,
      },
      {
        label: stage === "late" ? "Unforeseen impediment" : "Last-minute impediment",
        value:
          (stage === "late"
            ? "At least **72 hours before** 08:00 on polling day (by **Thursday 26 November, 08:00**), with proof."
            : "The 72-hour window ended on **Thursday 26 November at 08:00**: now, **immediately** and **before the table is set up**.") +
          ` If your notice came later, the ${F.excuseDays} days to ask for an excuse run from the notice: online with Cl@ve through the [excuse platform](${F.excuseApp}) (in Spanish) or on paper at the board.`,
      },
    ],
    faqAnswer: (board, address, stage) =>
      `With the Junta Electoral de Zona de ${board}. The ordinary excuse window, ${F.excuseDays} days from the notice, ended by ${d(F.lastExcuseDay, "en")} at the latest; if something stops you now, ${
        stage === "late"
          ? "tell the board at least 72 hours before 08:00 on Sunday (by Thursday 26 November, 08:00)"
          : "tell the board immediately and before the table is set up, because the 72-hour window ended on Thursday 26 November at 08:00"
      }, with proof. The board's address is ${address}. The allowance is €${F.allowanceEur}, and you get ${F.dayAfterHoursOff} hours off work on Monday ${d(F.dayAfter, "en")}.`,
  },
};


/** From polling day 08:00: nobody can still be told to file anything, so the section reports. */
const HELD: Record<Locale, LateWords> = {
  ca: {
    intro: (place, board) =>
      `L'Ajuntament ${ofCa(place)} va sortejar els membres de les meses del 29N, que es van reunir a les **8.00 del diumenge 29 de novembre** al seu local (LOREG, article 80.1). El termini per comunicar un impediment va acabar amb la constitució de la mesa (LOREG, article 27.4). La **Junta Electoral de Zona ${ofCa(board)}** és la que va rebre les excuses; la dieta i el descans del dilluns són més avall.`,
    rows: () => [
      {
        label: "Notificació",
        value: `Era l'única manera de saber-ho: no es publicava cap llista. Havia d'arribar com a molt tard el **${d(F.noticeBy, "ca")}**, amb el manual d'instruccions.`,
      },
      {
        label: "Constitució de la mesa",
        value: "Els membres titulars i els suplents es van reunir a les **8.00 del diumenge 29 de novembre** al local de la seva mesa (LOREG, article 80.1).",
      },
    ],
    faqAnswer: (board, address) =>
      `A la Junta Electoral de Zona ${ofCa(board)}, que és la que va rebre les excuses: el termini ordinari va acabar com a molt tard el ${d(F.lastExcuseDay, "ca")} i les meses es van constituir a les 8.00 del diumenge 29 de novembre. L'adreça de la Junta és ${address}. La dieta és de ${F.allowanceEur} € i el dilluns ${d(F.dayAfter, "ca")} tens ${F.dayAfterHoursOff} hores menys de feina.`,
  },
  es: {
    intro: (place, board) =>
      `El Ayuntamiento de ${place} sorteó a los miembros de las mesas del 29N, que se reunieron a las **8:00 del domingo 29 de noviembre** en su local (LOREG, artículo 80.1). El plazo para comunicar un impedimento terminó con la constitución de la mesa (LOREG, artículo 27.4). La **Junta Electoral de Zona de ${board}** es la que recibió las excusas; la dieta y el descanso del lunes están más abajo.`,
    rows: () => [
      {
        label: "Notificación",
        value: `Era la única forma de saberlo: no se publicaba ninguna lista. Tenía que llegar como muy tarde el **${d(F.noticeBy, "es")}**, con el manual de instrucciones.`,
      },
      {
        label: "Constitución de la mesa",
        value: "Los miembros titulares y los suplentes se reunieron a las **8:00 del domingo 29 de noviembre** en el local de su mesa (LOREG, artículo 80.1).",
      },
    ],
    faqAnswer: (board, address) =>
      `Ante la Junta Electoral de Zona de ${board}, que es la que recibió las excusas: el plazo ordinario terminó como muy tarde el ${d(F.lastExcuseDay, "es")} y las mesas se constituyeron a las 8:00 del domingo 29 de noviembre. La dirección de la Junta es ${address}. La dieta es de ${F.allowanceEur} € y el lunes ${d(F.dayAfter, "es")} tienes ${F.dayAfterHoursOff} horas menos de trabajo.`,
  },
  en: {
    intro: (place, board) =>
      `The town council of ${place} drew the members of the 29 November polling tables, who met at their polling place at **08:00 on Sunday 29 November** (LOREG art. 80.1). The window to report an impediment closed when the table was set up (LOREG art. 27.4). The **Junta Electoral de Zona de ${board}** is the board that received the excuses; the allowance and Monday's time off are below.`,
    rows: () => [
      {
        label: "Notice",
        value: `It was the only way to find out: no list was published. It had to arrive by **${d(F.noticeBy, "en")}** at the latest, with the instruction manual.`,
      },
      {
        label: "Setting up the table",
        value: "The titular members and the substitutes met at their table's polling place at **08:00 on Sunday 29 November** (LOREG art. 80.1).",
      },
    ],
    faqAnswer: (board, address) =>
      `With the Junta Electoral de Zona de ${board}, the board that received the excuses: the ordinary window ended by ${d(F.lastExcuseDay, "en")} at the latest and the tables were set up at 08:00 on Sunday 29 November. The board's address is ${address}. The allowance is €${F.allowanceEur}, and you get ${F.dayAfterHoursOff} hours off work on Monday ${d(F.dayAfter, "en")}.`,
  },
};

/** Null for a code missing from `jez.json` (none: every one of the 947 maps, tested) and from MESA_GONE_FROM on. */
/** `now` is the render instant: without it the section reads as in the first days (`early`). */
export function buildMesaDuty(m: Municipality, locale: Locale, date: (iso: string) => string, now?: Date): MesaDutyModel | null {
  if (now && now.getTime() >= MESA_GONE_FROM) return null;
  const jez = jezFor(m.code);
  if (!jez) return null;
  const w = WORDS[locale];
  const place = placeName(m, locale);
  const board = placeName(jez.boardSeat, locale);
  const district = placeName(jez.districtSeat, locale);
  const c: Case = jez.boardSeat.code !== jez.districtSeat.code ? "elsewhere" : m.code === jez.boardSeat.code ? "seat" : "same";
  const { towns, jec, directory } = JEZ.sources;
  const stage = mesaStage(now);
  const late = stage === "early" ? null : stage === "held" ? { stage: "late" as LateStage, words: HELD[locale] } : { stage, words: LATE[locale] };
  return {
    title: w.title(place),
    intro: late ? late.words.intro(place, board, late.stage) : w.intro(place, board),
    rows: late ? late.words.rows(late.stage) : w.rows,
    pay: w.pay,
    board: {
      label: w.boardLabel,
      name: w.boardName(board),
      address: jez.board.address,
      phones: jez.board.phones.map((p) => ({ display: phoneDisplay(p), href: `tel:+34${p}` })),
      phoneLabel: w.phoneLabel,
      note: w.note(c, place, district, board, m.code === jez.districtSeat.code),
      credit: w.credit,
    },
    guide: w.guide(b2href("mesa", locale), B2_TITLES.mesa[locale]),
    source: w.source(date(MESA_DUTY_CHECKED), { interior: EXCUSES_URL, loreg: LOREG_URL, jec: jec.url, directory: directory.url, towns: towns.url }),
    fact: { label: w.factLabel, value: w.boardName(board) },
    faq: {
      question: w.faqQuestion(place),
      answer: late ? late.words.faqAnswer(board, jez.board.address, late.stage) : w.faqAnswer(board, jez.board.address),
    },
  };
}
