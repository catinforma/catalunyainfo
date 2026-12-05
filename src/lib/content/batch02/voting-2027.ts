import type { Block } from "@/lib/content/blocks";
import type { Locale } from "@/lib/i18n/config";

import { FOREIGN_VOTE_URL, MUNICIPALS_2027 } from "./foreign-vote";
import { b2link, faq, h2, lead, paras, table } from "./shared";

/**
 * The how-to-vote guide looks to the next vote: Spain's local elections of
 * Sunday 23 May 2027 (lot 47A, 5 Dec 2026; docs/SEO_EXPERIMENTS.md, "2026-12-05
 * — Owner exception: how-to-vote EN").
 *
 * Why: /en/guides/how-to-vote-catalonia/ took 7,958 impressions in 7 days at
 * 8.5 and 0.4 % CTR (GSC 29 Nov-5 Dec) on "how to vote 2026 spain general
 * election", "... how to register to vote", "how to vote", "when are the
 * spanish elections": the 29 November election is over, the demand is not.
 * For an English-speaking resident the answer that matters now is who can vote
 * in the next election and how to get onto the roll in time.
 *
 * Read on 5 Dec 2026, 13:09-13:10 CET (curl -k: the INE's certificate chain is
 * incomplete for curl, as foreign-vote.ts notes):
 *  - INE, www.ine.es/dyngs/CEL/index.htm?cid=383 (and /en/): "Los ciudadanos de
 *    la UE, no españoles, residentes en España, podrán votar en las elecciones
 *    municipales de 23 de mayo de 2027 si están incluidos en el censo electoral
 *    vigente de esas elecciones y son mayores de edad el día de la votación";
 *    "se requiere la inscripción previa en el Padrón municipal y haber
 *    manifestado su voluntad"; "las inscripciones en los padrones municipales y
 *    las declaraciones formales deberán realizarse no más tarde del día 30 de
 *    diciembre de 2026"; "El 23 de mayo de 2027 se celebrarán en España
 *    elecciones municipales"; "Los países con los que España ha firmado Acuerdos
 *    son: Bolivia, Cabo Verde, Chile, Colombia, Corea, Ecuador, Islandia,
 *    Noruega, Nueva Zelanda, Paraguay, Perú, Reino Unido y Trinidad y Tobago";
 *    "Quienes se inscribieron en el censo electoral de las elecciones
 *    municipales del año 2023, deberán inscribirse de nuevo"; "tres años en el
 *    momento de la solicitud para nacionales de Reino Unido"; "El plazo
 *    establecido de presentación de solicitudes es del 1 de diciembre de 2026 al
 *    15 de enero de 2027"; "Las solicitudes realizadas fuera del plazo anterior
 *    serán desestimadas".
 *  - INE, cid=42: "Los electores comunitarios que hayan sido inscritos en el
 *    censo electoral permanecerán inscritos en el mismo hasta que soliciten su
 *    exclusión o se proceda de oficio a su exclusión".
 * The dates themselves are MUNICIPALS_2027 (foreign-vote.ts), the dedicated
 * guide's; this file links there for the detail and repeats none of its steps.
 *
 * Not published yet, and so not printed: the decree calling the election (due
 * in the BOE on 30 March 2027, LOREG 42.3), and with it the 2027 voter-card,
 * postal-vote and campaign dates. VOTING_2027_REREAD_BY (tests) fails on
 * 31 March 2027 so the decree is written in.
 *
 * The copy changes by itself at Madrid midnight after each deadline (dateWindow
 * blocks; the nightly cron re-renders pages carrying them): until 30 December
 * both windows are open, until 15 January only the agreement countries', then
 * both have closed.
 */

export const VOTING_2027_AS_OF = "2026-12-05";
/** The decree is due in the BOE on 30 March 2027: re-read it and write in the 2027 dates by then. */
export const VOTING_2027_REREAD_BY = "2027-03-31";

type Phase = "open" | "euClosed" | "closed";

const WINDOWS: Record<Phase, { from: string; until: string }> = {
  open: { from: "2026-11-30T00:00:00+01:00", until: "2026-12-31T00:00:00+01:00" },
  euClosed: { from: "2026-12-31T00:00:00+01:00", until: "2027-01-16T00:00:00+01:00" },
  closed: { from: "2027-01-16T00:00:00+01:00", until: "2027-05-24T00:00:00+02:00" },
};
const PHASES = Object.keys(WINDOWS) as Phase[];

// The window edges are the guide's own dates: a test holds them together.
export const VOTING_2027_WINDOWS = WINDOWS;
export { MUNICIPALS_2027 };

const a = (label: string, url: string) => `[${label}](${url})`;
const U = FOREIGN_VOTE_URL;

/** The lead of the English edition from 30 Nov: the next election first, then who must do what by when. */
function enLead(phase: Phase): string {
  const intro =
    "Spain's next election is the **local (municipal) elections on Sunday 23 May 2027**, when every town elects its council; the electoral law sets them on the fourth Sunday of May, and polling stations open from 9:00 to 20:00 (article 84). **Spanish citizens** living in Spain do not register: the INE builds the electoral roll from the padrón, the municipal register.";
  const foreign = {
    open: `**Foreign residents vote only in local elections, and only if they are on the roll in time:** EU citizens must be on the padrón and declare that they want to vote **by 30 December 2026** (once: an earlier declaration still counts), and nationals of the UK, Norway and 11 other countries with a voting agreement must apply **between 1 December 2026 and 15 January 2027**, again for every election (${a("INE", U.ine2027En)}).`,
    euClosed: `**Foreign residents vote only in local elections, and only if they are on the roll:** the EU citizens' deadline was 30 December 2026 (a declaration made for an earlier election still counts), and nationals of the UK, Norway and 11 other countries with a voting agreement can apply **until 15 January 2027**, again for every election (${a("INE", U.ine2027En)}).`,
    closed: `**Foreign residents vote only in local elections, and only if they got onto the roll in time:** the deadlines were 30 December 2026 for EU citizens (an earlier declaration still counts) and 15 January 2027 for nationals of the UK, Norway and the other countries with a voting agreement; the INE rejects later requests (${a("INE", U.ine2027En)}).`,
  }[phase];
  return `${intro} ${foreign} The decree calling the election is due in the BOE on 30 March 2027, and the 2027 dates for voter cards and postal votes come with it. Spain's general election of 29 November 2026 has been held; its rules and full calendar are kept below.`;
}

/** The English lead for the `after` phase, one variant per deadline window. */
export function enLead2027(): Block[] {
  return PHASES.map((phase) => ({ type: "dateWindow", ...WINDOWS[phase], on: [lead(enLead(phase))] }) as Block);
}

type Copy = {
  title: string;
  intro: string;
  caption: string;
  headers: string[];
  rows: (phase: Phase) => string[][];
  more: string;
  pending: string;
  faq: (phase: Phase) => { question: string; answer: string }[];
};

const EU_BY: Record<Locale, string> = { ca: "30 de desembre de 2026", es: "30 de diciembre de 2026", en: "30 December 2026" };
const AGREEMENT: Record<Locale, string> = {
  ca: "de l'1 de desembre de 2026 al 15 de gener de 2027",
  es: "del 1 de diciembre de 2026 al 15 de enero de 2027",
  en: "1 December 2026 to 15 January 2027",
};
const PASSED: Record<Locale, string> = { ca: " (ja ha passat)", es: " (ya ha pasado)", en: " (passed)" };

const COPY: Record<Locale, Copy> = {
  en: {
    title: "Who can vote on 23 May 2027, and how to get on the roll",
    intro: "Local elections are the one vote in Spain open to some foreign residents. Everyone votes in the town where they are on the padrón, and must be 18 on polling day. What each group has to do, from the INE's page for these elections:",
    caption: "Spain's local elections of 23 May 2027: who votes and what to do",
    headers: ["Who", "Can vote?", "What to do", "Deadline"],
    rows: (phase) => [
      ["Spanish citizens", "Yes", "Nothing: the roll comes from the padrón", "—"],
      ["EU citizens", "Yes, if on the padrón and on the roll", "Declare your wish to vote, once (online with Cl@ve or the letter's code, by post or at the town hall)", `${EU_BY.en}${phase === "open" ? "" : PASSED.en}`],
      ["UK (3 years' legal residence when applying), Norway and 11 other agreement countries", "Yes, with residence authorisation and the residence the agreement requires", "Apply for this election, even if you voted in 2023", `${AGREEMENT.en}${phase === "closed" ? PASSED.en : ""}`],
      ["Everyone else", "No", "—", "—"],
    ],
    more: `The 13 agreement countries are Bolivia, Cabo Verde, Chile, Colombia, Ecuador, Iceland, Korea, New Zealand, Norway, Paraguay, Peru, Trinidad and Tobago and the United Kingdom. Step by step, with the INE links and what happens after a late request: ${b2link("foreignVote", "en", "can foreigners vote in Spain's local elections")}.`,
    pending: "Not published yet: the decree calling the election (due in the BOE on 30 March 2027) and, with it, the 2027 dates for voter cards, postal votes and the campaign. This guide adds them when they are out.",
    faq: (phase) => [
      {
        question: "When is the next election in Spain?",
        answer: "The local (municipal) elections on Sunday 23 May 2027, the fourth Sunday of May as the electoral law sets; the decree calling them is due in the BOE on 30 March 2027. The last vote was the general election of 29 November 2026. No regional election has been called in Catalonia, whose parliament's term runs to 12 May 2028.",
      },
      {
        question: "Can foreigners vote in Spain's local elections in 2027?",
        answer: {
          open: "EU citizens can, if they are on the padrón and declare their wish to vote by 30 December 2026 (once; an earlier declaration still counts). Nationals of the UK, Norway and 11 other countries with a voting agreement can, if they meet its residence requirement and apply between 1 December 2026 and 15 January 2027. Other foreign residents cannot.",
          euClosed: "EU citizens can if they declared their wish to vote by 30 December 2026 or for an earlier election. Nationals of the UK, Norway and 11 other countries with a voting agreement can still apply until 15 January 2027 if they meet its residence requirement. Other foreign residents cannot.",
          closed: "Only those already on the roll: EU citizens who declared by 30 December 2026 or for an earlier election, and agreement-country nationals (the UK and Norway among them) who applied between 1 December 2026 and 15 January 2027. Later requests are rejected. Other foreign residents cannot vote.",
        }[phase],
      },
    ],
  },
  es: {
    title: "Quién puede votar el 23 de mayo de 2027 y cómo entrar en el censo",
    intro: "Las municipales son las únicas elecciones en España abiertas a algunos extranjeros residentes. Se vota en el municipio del padrón y hay que tener 18 años el día de la votación. Qué tiene que hacer cada uno, según la página del INE para estas elecciones:",
    caption: "Municipales del 23 de mayo de 2027: quién vota y qué hacer",
    headers: ["Quién", "¿Puede votar?", "Qué hacer", "Plazo"],
    rows: (phase) => [
      ["Españoles", "Sí", "Nada: el censo sale del padrón", "—"],
      ["Ciudadanos de la UE", "Sí, si están empadronados y en el censo", "Manifestar la voluntad de votar, una sola vez (por internet con Cl@ve o el código de la carta, por correo o en el ayuntamiento)", `${EU_BY.es}${phase === "open" ? "" : PASSED.es}`],
      ["Reino Unido (3 años de residencia legal al solicitarlo), Noruega y otros 11 países con acuerdo", "Sí, con autorización de residencia y la residencia que fije el acuerdo", "Pedir la inscripción para estas elecciones, aunque se votara en 2023", `${cap(AGREEMENT.es)}${phase === "closed" ? PASSED.es : ""}`],
      ["El resto", "No", "—", "—"],
    ],
    more: `Los 13 países con acuerdo son Bolivia, Cabo Verde, Chile, Colombia, Corea, Ecuador, Islandia, Noruega, Nueva Zelanda, Paraguay, Perú, Reino Unido y Trinidad y Tobago. Paso a paso, con los enlaces del INE: ${b2link("foreignVote", "es", "el voto de los extranjeros en las municipales")}.`,
    pending: "Aún sin publicar: el decreto de convocatoria (debe salir en el BOE el 30 de marzo de 2027) y, con él, las fechas de 2027 de la tarjeta censal, el voto por correo y la campaña. Esta guía las añadirá cuando salgan.",
    faq: (phase) => [
      {
        question: "¿Pueden votar los extranjeros en las municipales de 2027?",
        answer: {
          open: "Los ciudadanos de la UE, si están empadronados y manifiestan su voluntad de votar hasta el 30 de diciembre de 2026 (una sola vez: la de elecciones anteriores sigue valiendo). Los nacionales del Reino Unido, Noruega y otros 11 países con acuerdo, si cumplen la residencia que fija el acuerdo y lo piden del 1 de diciembre de 2026 al 15 de enero de 2027. El resto, no.",
          euClosed: "Los ciudadanos de la UE que manifestaron su voluntad de votar hasta el 30 de diciembre de 2026 o para unas elecciones anteriores. Los nacionales del Reino Unido, Noruega y otros 11 países con acuerdo aún pueden pedirlo hasta el 15 de enero de 2027. El resto, no.",
          closed: "Solo quienes ya están en el censo: los ciudadanos de la UE que lo manifestaron hasta el 30 de diciembre de 2026 o para unas elecciones anteriores, y los nacionales de países con acuerdo que lo pidieron del 1 de diciembre de 2026 al 15 de enero de 2027. Las solicitudes posteriores se desestiman.",
        }[phase],
      },
    ],
  },
  ca: {
    title: "Qui pot votar el 23 de maig de 2027 i com entrar al cens",
    intro: "Les municipals són les úniques eleccions a Espanya obertes a alguns estrangers residents. Es vota al municipi del padró i cal tenir 18 anys el dia de la votació. Què ha de fer cadascú, segons la pàgina de l'INE per a aquestes eleccions:",
    caption: "Municipals del 23 de maig de 2027: qui vota i què cal fer",
    headers: ["Qui", "Pot votar?", "Què cal fer", "Termini"],
    rows: (phase) => [
      ["Espanyols", "Sí", "Res: el cens surt del padró", "—"],
      ["Ciutadans de la UE", "Sí, si estan empadronats i al cens", "Manifestar la voluntat de votar, un sol cop (per internet amb Cl@ve o el codi de la carta, per correu o a l'ajuntament)", `${EU_BY.ca}${phase === "open" ? "" : PASSED.ca}`],
      ["Regne Unit (3 anys de residència legal en demanar-ho), Noruega i 11 països més amb acord", "Sí, amb autorització de residència i la residència que fixi l'acord", "Demanar la inscripció per a aquestes eleccions, encara que s'hagués votat el 2023", `${cap(AGREEMENT.ca)}${phase === "closed" ? PASSED.ca : ""}`],
      ["La resta", "No", "—", "—"],
    ],
    more: `Els 13 països amb acord són Bolívia, Cap Verd, Xile, Colòmbia, Corea, l'Equador, Islàndia, Noruega, Nova Zelanda, el Paraguai, el Perú, el Regne Unit i Trinitat i Tobago. Pas a pas, amb els enllaços de l'INE: ${b2link("foreignVote", "ca", "el vot dels estrangers a les municipals")}.`,
    pending: "Encara sense publicar: el decret de convocatòria (ha de sortir al BOE el 30 de març de 2027) i, amb ell, les dates del 2027 de la targeta censal, el vot per correu i la campanya. Aquesta guia les afegirà quan surtin.",
    faq: (phase) => [
      {
        question: "Poden votar els estrangers a les municipals del 2027?",
        answer: {
          open: "Els ciutadans de la UE, si estan empadronats i manifesten la voluntat de votar fins al 30 de desembre de 2026 (un sol cop: la d'eleccions anteriors continua valent). Els nacionals del Regne Unit, Noruega i 11 països més amb acord, si compleixen la residència que fixa l'acord i ho demanen de l'1 de desembre de 2026 al 15 de gener de 2027. La resta, no.",
          euClosed: "Els ciutadans de la UE que van manifestar la voluntat de votar fins al 30 de desembre de 2026 o per a unes eleccions anteriors. Els nacionals del Regne Unit, Noruega i 11 països més amb acord encara ho poden demanar fins al 15 de gener de 2027. La resta, no.",
          closed: "Només els que ja són al cens: els ciutadans de la UE que ho van manifestar fins al 30 de desembre de 2026 o per a unes eleccions anteriors, i els nacionals de països amb acord que ho van demanar de l'1 de desembre de 2026 al 15 de gener de 2027. Les sol·licituds posteriors es desestimen.",
        }[phase],
      },
    ],
  },
};

function cap(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

/** The section, one variant per deadline window; nothing after polling day. */
export function voters2027(locale: Locale): Block[] {
  const t = COPY[locale];
  return PHASES.map(
    (phase) =>
      ({
        type: "dateWindow",
        ...WINDOWS[phase],
        on: [...h2(t.title, t.intro), table(t.caption, t.headers, t.rows(phase)), ...paras(t.more, t.pending), faq(t.faq(phase))],
      }) as Block,
  );
}

/** EN FAQ answer from 30 Nov for "Can foreigners or EU citizens vote in Spain's general election?" (index 2). */
export const EN_FOREIGNERS_GENERAL =
  "No. Only Spanish citizens aged 18 or over who are on the electoral roll can vote in a general election (electoral law, article 2), whatever a foreign resident's status or length of stay. Local elections are different: in the next ones, on 23 May 2027, EU citizens and nationals of 13 countries with a voting agreement, the UK and Norway among them, can vote if they get onto the roll in time; who and by when is in the section on 23 May 2027 above.";

/** The phase a render date falls in, for tests and the log. */
export function voting2027Phase(at: Date): Phase | null {
  return PHASES.find((p) => at.getTime() >= Date.parse(WINDOWS[p].from) && at.getTime() < Date.parse(WINDOWS[p].until)) ?? null;
}
