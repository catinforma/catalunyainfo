import type { Block } from "@/lib/content/blocks";
import { TRAINS } from "@/lib/content/features/trains";
import type { Locale } from "@/lib/i18n/config";
import { hubPath as rodaliesHub } from "@/lib/programmatic/rodalies/paths";
import { TODAY_NAME, todayPath } from "@/lib/programmatic/today/paths";

import { WEEKDAY_NAMES, addDays, weekdayIndex } from "@/lib/content/holidays/calendar";
import { dateYear, dayDate } from "./festive";
import {
  b2Related,
  b2link,
  isMergedB2,
  PAST_STRIKES_ID,
  callout,
  faq,
  fold,
  h2,
  h3,
  keyFacts,
  languageLinks,
  lead,
  list,
  paras,
  table,
  verifiedLine,
  B2_TITLES,
  type B2Article,
  type B2Key,
  type B2Source,
} from "./shared";
import { sourcesCheckedLine } from "./strike-citable";
import { STRIKE_TOMORROW_ANCHOR, STRIKE_TOMORROW_ID } from "./strike-tomorrow-link";
import { strikeNewsItem } from "./strike-news";
import { caAl, caDel, caEl } from "@/lib/programmatic/holidays/format";

/**
 * "Vaga avui a Catalunya: què funciona" — one evergreen URL per language, one
 * dated section per strike, so the page keeps its authority from one strike to
 * the next (research_notes/x10 §B2 #7).
 *
 * Every fact was read on 27 Oct 2026 on the organiser's, the operator's or the
 * official gazette's own page (fact pack: research_notes/x10/strikes-hub-factpack.md):
 *
 *  - 29 Oct: SEMAF's call of 16 Oct (Grupo Renfe drivers, 00:01-23:59) and
 *    Rodalies' notice updated 26 Oct (Departament d'Empresa i Treball minimum
 *    services: 66% at peak times, 33% the rest of the day; per-line PDFs).
 *  - 30 Oct and 2 Nov: Ouigo's own notice (SEMAF; 71% approved by the
 *    Ministry of Transport, 55 of 77 trains; every Barcelona train runs).
 *  - 11 Nov: CCOO (19 Oct: "ya está registrada", presented with UGT, CGT,
 *    CNT, Confederación Intersindical, CO.BAS, Sindicato de Inquilinas, Unión
 *    de Actores y Actrices), UGT, CCOO de Catalunya (hours and shifts), UGT de
 *    Catalunya, CGT Catalunya and USTEC·STEs. Minimum services not published.
 *  - Legal basis only from the BOE (Constitution art. 28.2; RDL 17/1977 arts.
 *    3, 4 and 10.2) and the DOGC (Ordres EMT/38/2024 and EMT/201/2024, which
 *    cite Decret 120/1995; the decree itself is a scanned PDF).
 *
 * Added on 30 Oct 2026 (read that day on the organiser's or the Generalitat's
 * own page):
 *  - Doctors' indefinite strike: the Departament d'Empresa i Treball's order
 *    of 22 Oct (e-Tauler notice 654506: Metges de Catalunya, from 08:00 on
 *    28 Oct, indefinite; minimum services) and Metges de Catalunya's notices
 *    of 10 Sep and 28 Oct.
 *  - Renfe drivers on 10 and 12 Nov: SEMAF's notice nº 2026-51 of 29 Oct
 *    ("paro total" on the 10th, "paros parciales a lo largo de la jornada" on
 *    the 12th; no hours, no minimum services yet).
 *  - 29 Oct: the order itself (e-Tauler notice 654526, signed 22 Oct: 33% off
 *    peak, 66% at peak), beside Rodalies' notice.
 *  e-Tauler withdraws its notices after about four weeks (these two on 19 Nov
 *  2026): once the DOGC prints the order with its number, swap the link.
 *
 * Re-checked on the evening of 30 Oct 2026 (research_notes/x10/strikes-hub-factpack-2026-10-30.md):
 *  - Both orders are in the DOGC (núm. 9780, 26 Oct 2026): Ordre EMT/209/2026
 *    (doctors) and Ordre EMT/210/2026 (Renfe, 29 Oct). The links now point at
 *    the Portal Jurídic ELI, which does not expire; e-Tauler is no longer cited
 *    for them.
 *  - Doctors: Metges de Catalunya's news list (newest items 28 and 30 Oct)
 *    announces no agreement and no end date; the strike is still open.
 *  - Ouigo: the Ministry of Transport's resolution of 27 Oct sets 72.41% of
 *    trains and lists six days, two full (30 Oct, 2 Nov) and four of partial
 *    stoppages (6 and 9 Nov, 4 and 8 Dec, 06:00-12:00 and 18:00-23:59).
 *    Ouigo's own page answers 403 to every reader we have; its "55 of 77"
 *    (read 27 Oct) matches the resolution's 40 + 37 trains on the two full days.
 *  - SEMAF 10 and 12 Nov and the 11N general strike: no order in the DOGC up
 *    to núm. 9784 (30 Oct), none on Treball's e-Tauler list (newest 23 Oct),
 *    no resolution on the Ministry of Transport's rail list, no notice at
 *    Rodalies, Renfe, TMB or FGC; SEMAF has not called anything off.
 *  - Education strike on Thu 26 Nov: announced by USTEC·STEs and CGT
 *    Ensenyament on 28 Oct (their own pages); no hours, no order yet. For the
 *    8 Sep 2026 education strike the order was signed on 3 Sep.
 *  - Groundforce (ground handling at El Prat, CGT, indefinite since 4 Aug
 *    2026): the Ministry's resolution of 28 Sep sets flight protection from
 *    1 Oct to 30 Nov. It sits in the airports paragraph of "how minimum
 *    services work", not as a dated strike: whether it is still being held
 *    is in no official source, and as an open strike it would push Renfe's
 *    10/12 Nov out of the meta description.
 *  - Left out: the Irvia strike (maintenance staff of the Rodalies and
 *    regional trains, 19 Oct to 1 Nov, Ordre EMT/211/2026, 33% of the
 *    maintenance work): Rodalies had no notice for it on 30 Oct, and the
 *    order announces no change to passenger trains. UGT FICA's meat-industry
 *    strike of 9-13 Nov: no passenger, patient or school service.
 *
 * Re-checked on the evening of 2 Nov 2026 (research_notes/x10/strikes-hub-factpack-2026-11-02.md):
 *  - Doctors: Metges de Catalunya's news list (newest item 30 Oct) and its
 *    home page announce no agreement, suspension or end; Treball's list has
 *    no new order for it. Still open.
 *  - SEMAF 10 and 12 Nov: SEMAF's notice nº 2026-52 of 2 Nov keeps the
 *    "huelga que hemos convocado los días 10 y 12 de noviembre", still with
 *    no hours. No Ministry resolution (rail list: newest the Ouigo one of 27
 *    Oct and a 28 Oct amendment to the 29 Oct Renfe one), no order in the DOGC
 *    (núm. 9785, 2 Nov) or on Treball's list (newest Renfe entry 23 Oct), no
 *    notice at Rodalies. Precedent for 29 Oct: Generalitat order 7 days
 *    before (so about 3 Nov), Ministry resolution 6 days before (about 4 Nov).
 *  - 11N: no order (DOGC 9785, Treball's list), no notice at Rodalies, TMB or
 *    FGC; 11n.cat, ugt.cat and cgtcatalunya.cat give no demonstration time or
 *    place.
 *  - Education 26 Nov: the joint press release of 28 Oct (USTEC-STEs, CGT,
 *    La Intersindical, COS and CNT with the Assemblea Educativa de Catalunya,
 *    PDF on cgtensenyament.cat) lists "26 de novembre: vaga de les
 *    treballadores de l'educació" and "21 de novembre: manifestació en
 *    defensa de l'educació pública", details of the march still to come. No
 *    hours, no order.
 *  - Ouigo: no change; the all-day strike of 2 Nov is on today, so it stays
 *    upcoming until STRIKES_AS_OF moves past it.
 *  - Left out: the strike of the A&E staff at Parc de Salut Mar (Hospital del
 *    Mar), 21:30 on 2 Nov to 07:45 on 4 Nov. The Generalitat's order of 2 Nov
 *    (e-Tauler only, no DOGC number yet) keeps A&E and the special units
 *    running normally, so no patient would notice, and it is over before the
 *    next deploy. Treball's other entries (TMB, social sector) were for October.
 *
 * Re-checked on the afternoon of 3 Nov 2026 (research_notes/x10/strikes-hub-factpack-2026-11-03.md):
 *  - Ouigo: the all-day strike of 2 Nov is past and moves to "past strikes"
 *    with what was published for it (the Ministry's resolution of 27 Oct,
 *    Ouigo's 55 of 77 of 27 Oct). Ouigo's page still answers 403. The partial
 *    stoppages of 6 and 9 Nov and 4 and 8 Dec stay, from the same resolution.
 *  - Doctors: Metges de Catalunya's news list (newest item still 30 Oct) and
 *    home page (agenda: executive council on 3 Nov) announce no agreement,
 *    suspension or end. Still open.
 *  - SEMAF 10 and 12 Nov: nothing new from SEMAF (newest notice nº 2026-52 of
 *    2 Nov, feed included); no order yet in the DOGC (núm. 9786, 3 Nov, has
 *    only Ordre EMT/215/2026, Parc de Salut Mar) or on Treball's list (newest
 *    entry 2 Nov); no resolution on the Ministry's rail list (newest 28 Oct);
 *    no notice at Rodalies. The 29 Oct precedent (order 7 days before,
 *    resolution 6 days before) points at 3-4 Nov: not out at 17:00 on the 3rd.
 *  - 11N: no order (DOGC 9786, Treball's list), no Ministry resolution (rail
 *    or air), no notice at Rodalies, TMB or FGC. The demonstration time and
 *    place are on the 11N page, from the Sindicat de Llogateres' own notice;
 *    the hub keeps CCOO de Catalunya's line and links there.
 *  - Education 26 Nov and the 21 Nov march: nothing new on sindicat.net or
 *    cgtensenyament.cat (no hours, no order, no march details).
 *  - No new strike for 3-30 Nov that a traveller, patient or family would
 *    notice: Treball's list, the DOGC, the Ministry's rail and air lists,
 *    TMB, FGC and Rodalies have nothing new. CCOO's Semillas Batlle strike
 *    (6 Nov, a seed company in Bell-lloc d'Urgell) touches no public service.
 *
 * Left out on purpose (press only, not confirmed by an organiser or an
 * operator): the 11N demonstration's place and time, Rodalies' peak-hour
 * bands for a strike whose order is not out, the TMB bus stoppages of
 * October (an order was signed on 2 Oct; whether they were called off is
 * only in the press), any 11N percentage. Ouigo's further dates (6 and 9 Nov,
 * 4 and 8 Dec) were press only until the Ministry's resolution of 27 Oct
 * listed them: they are in now, from that resolution.
 *
 * HOW TO UPDATE (the lead):
 *  - New strike: add an entry to STRIKES (dates, title, facts, minimum
 *    services, sources), move STRIKES_AS_OF to the day you checked, run the
 *    tests, deploy, publish `?only=strikes`.
 *  - Minimum services out: set `minimumServices.status = "published"`, rewrite
 *    `minimumServices.text` and `msShort` from the order/operator, add the
 *    order to `sources`, move STRIKES_AS_OF, deploy, publish `?only=strikes`.
 *  - 11 November: the general strike also has its own page (`strike-11n.ts`,
 *    one minimum-services slot per sector). Update both and publish
 *    `?only=strike-11n`, which republishes that page and this hub; a test
 *    fails if this entry and that page disagree on whether the order is out.
 *  - The day after a listed strike: move STRIKES_AS_OF (the test
 *    "no listed strike is shown as upcoming after its last day" fails until
 *    you do), so it is rendered under "past strikes". A past strike may not
 *    stay "pending": record what was published, or set "none" and say why.
 *  - Indefinite strike (`indefinite`): it stays "in progress" until you set
 *    `indefinite.endedOn` to the day it was called off or ended. Re-check
 *    the organiser at least weekly: a test fails seven days after
 *    STRIKES_AS_OF while one is still open.
 *  - `affects` drives the "what runs" table at the top: list every service a
 *    traveller, patient or family would notice.
 *  - Strike guides (4 Nov 2026): an entry with `guide` also has a page of its
 *    own (strike-guides.ts: Renfe, education 26 Nov), built from this
 *    entry only, titles and dates included. Edit the entry, never the guide;
 *    `?only=strikes` republishes the hub and every guide. If a day is called
 *    off, remove it from `dates` (the guide's title follows); if the whole
 *    strike is called off, say so in `facts` and set `minimumServices` to
 *    "none" once its day has passed, as for any other strike.
 */

/**
 * The day the list was last brought up to date. Upcoming and past are decided
 * against this date, never against the clock: the HTML must be the same
 * whichever day it is rendered.
 *
 * 11 Nov 2026: re-read on the morning of the general strike: SEMAF (12 Nov
 * called off, new strike on 23 Nov, 17 Nov kept), SCF (Adif 17 and 19 Nov),
 * Renfe's service notices (12 Nov "programación habitual"), the Ministry of
 * Transport's rail list (newest: the 6 Nov resolution for 10/12 Nov and the
 * 11N ones; none for 17, 19 or 23 Nov), the Departament d'Empresa i Treball's
 * list (newest entry 11 Nov, meat industry; nothing for the rail strikes or
 * education on 26 Nov), USTEC·STEs (26N still announced, no registered call
 * or minimum services) and Metges de Catalunya (indefinite strike still on,
 * newest notice 10 Nov).
 *
 * 12 Nov 2026: re-read the morning after the general strike: SEMAF (newest
 * notice still 10 Nov: 23 Nov strike), SCF (Adif 17 and 19 Nov kept; newest
 * items 10-11 Nov, no call-off), the Ministry of Transport's rail list (newest
 * still the 6 Nov resolution; none for 17, 19 or 23 Nov), the Departament
 * d'Empresa i Treball's list (newest entry 11 Nov, meat industry; nothing for
 * the rail strikes or education on 26 Nov), ALFERRO (newest communiqué 82,
 * no new dates), USTEC·STEs (nothing new on 26N) and Metges de Catalunya
 * (indefinite strike still on, newest notice 10 Nov). The 11N strike is past.
 *
 * 13 Nov 2026: re-read. NEW: the Departament d'Empresa i Treball's list has
 * two orders of 12 Nov for the 17 Nov strike (e-Tauler 658536, Grupo Renfe,
 * Rodalies and regional trains: 66% at peak, 06:00-09:30 and 17:00-20:30,
 * 33% the rest of the day; the order lists the registered calls of FeSMC-UGT,
 * CCOO, SF-Intersindical, SEMAF, ALFERRO and SFF-CGT, 00:00 to 23:59, all
 * Grupo Renfe staff; and 658527, LogiRail, left out: no passenger notices
 * it). Unchanged: the Ministry of Transport's rail list (newest still the
 * 6 Nov resolution plus the 11N ones; none for 17, 19 or 23 Nov), SEMAF
 * (newest notice 10 Nov), CCOO rail (12 Nov: "La huelga del 17 de noviembre
 * sigue siendo necesaria"), SCF (nº 35 of 12 Nov keeps 17 and 19 Nov),
 * ALFERRO (newest communiqué 82), USTEC·STEs (12 Nov: buses to the 21 Nov
 * march; nothing new on 26N), CGT Ensenyament (nothing new), Treball (no
 * order for 23 or 26 Nov), Rodalies (no strike notice) and Metges de
 * Catalunya (indefinite strike still on, newest items 10-12 Nov).
 *
 * 16 Nov 2026 (~15:00): re-read. NEW for the 17th: the Ministry of
 * Transport's resolution of 12 Nov for Grupo Renfe (Cercanías 75 % at peak /
 * 50 %, Media Distancia 65 % on average, AVE and long distance 72 %, freight
 * 26 %), Renfe's notice of 14 Nov with the same figures, the Ministry's
 * resolutions of 13 Nov for Iryo (70 %, 28 of 40 trains) and Ouigo (65,38 %,
 * 17 of 26), the Basque Government's order of 13 Nov (Cercanías Bilbao and
 * San Sebastián 50 % / 25 %), Rodalies' notice (updated 14 Nov) with a
 * timetable per line, SEMAF nº 2026-33 of 14 Nov (17 and 23 kept). Unchanged:
 * no resolution for Adif (17 or 19) or for 23 Nov on the Ministry's list;
 * SCF (newest nº 36 of 13 Nov, no call-off), CCOO rail (13 Nov: the
 * Secretary of State asked the unions to reconsider; no call-off), ALFERRO
 * (no new communiqué), the Departament d'Empresa i Treball's list (the 17 Nov
 * Renfe order now also in DOGC núm. 9794 of 13 Nov; nothing for 23 or 26
 * Nov), USTEC·STEs (26N still announced, newest items 13 and 16 Nov), CGT
 * Ensenyament (nothing new) and Metges de Catalunya (indefinite strike, no
 * call-off).
 *
 * 17 Nov 2026 (~10:30 UTC, the 17N strike day): re-read. New on the
 * Departament d'Empresa i Treball's list (16 Nov): the order of 13 Nov for
 * the doctors' strike of Sindicato Médicos Unidos (08:00 16 Nov to 08:00 28
 * Nov, ICS and every SISCAT provider), now an entry of its own; and the order
 * of 16 Nov amending Ordre EMT/227/2026 (17 Nov Renfe order) to add Renfe's
 * works council among the callers (same minimum services). SCFCOM 37 (16
 * Nov) keeps the 19th; still no Adif resolution on the Ministry's list.
 * Unchanged: SEMAF (nº 2026-34, 16 Nov), Metges de Catalunya (no call-off,
 * newest 17 Nov), USTEC·STEs and CGT Ensenyament (nothing new on 26N), no
 * order for 23 or 26 Nov. Searched for and not found on the list or any
 * organiser: an ambulance strike in Sabadell, a self-employed (autònoms)
 * strike.
 *
 * 17 Nov 2026 (~16:00-17:10 CET): re-read again
 * (research_notes/x10/strikes-wave-17nov-factpack.md). NEW: the Departament
 * d'Empresa i Treball's order of 16 Nov for 23 Nov (e-Tauler 659191, on its
 * list on the 17th): SEMAF at Grupo Renfe, registered 11 Nov, 0.01 to 23.59,
 * all drivers; Rodalies and regional trains 66 % at peak (06:00-09:30,
 * 17:00-20:30), 33 % the rest. The 21N march: 12:00, plaça d'Urquinaona
 * (USTEC·STEs and CGT Ensenyament, 17 Nov). Unchanged: no Ministry resolution
 * for Adif (17, 19) or 23 Nov on the rail or air lists; SCF (newest SCFCOM
 * 37, 16 Nov, 19th kept); SEMAF (nº 2026-34 keeps the 23rd); no order for 26
 * Nov on Treball's list or the newest 60 e-Tauler edicts; USTEC·STEs nothing
 * new on 26N; Metges de Catalunya and the SMU, no call-off.
 *
 * 18 Nov 2026 (afternoon): re-read (research_notes/x10/strikes-18nov-factpack.md).
 * NEW: SCF called off the 19 Nov strike at Adif: "SCF ha acordado la
 * desconvocatoria para el día 19" (SCFCOM 38, 17 Nov, 22:25, after Adif
 * accepted its demands). The rail entry keeps the 17th only, so it is past
 * and the Renfe guide moves to the 23rd. Unchanged: the Ministry of
 * Transport's rail list (newest still the 12 Nov Grupo Renfe resolution; none
 * for Adif or for the 23rd) and air list (newest the 17N ones); SEMAF nº
 * 2026-35 (17 Nov) keeps the 23rd; the Departament d'Empresa i Treball's list
 * (newest 17 Nov, the 23rd's order) and the newest 100 e-Tauler edicts (16-18
 * Nov): no order for 26 Nov; USTEC·STEs (home page: "una vaga educativa el
 * dia 26N", no hours) and CGT Ensenyament (newest 17 Nov, 21N manifesto):
 * nothing new on 26N; Metges de Catalunya (newest item 17 Nov, no call-off);
 * SMU (no call-off, Barcelona march on the 19th at 18:00 from Drassanes).
 *
 * 19 Nov 2026 (~12:00 CET): re-read (research_notes/x10/strikes-19nov-factpack.md).
 * NEW for 26 Nov: CGT Ensenyament's item of 18 Nov ("El pròxim dijous 26 de
 * novembre us convoquem a la vaga juntament amb l'Assemblea Educativa de
 * Catalunya i els sindicats CNT, COS, Intersindical i USTEC") links its strike
 * notice to the Departament d'Empresa i Treball: all Catalonia, 26 Nov "de les
 * 00:00 hores i fins les 24:00 hores", each worker during their own working
 * day; teachers and non-teaching staff of state schools, nursery schools,
 * EAP/CREETDIC, and school leisure, canteen and transport staff at state,
 * private and concertada schools. USTEC·STEs, 18 Nov: "El 26N hi ha convocada
 * una vaga a l'educació". Still no order for 26 Nov on Treball's list
 * (newest entry 17 Nov, the 23rd's order) or in the newest 100 e-Tauler edicts
 * (17-19 Nov). Unchanged: the Ministry of Transport's rail list (newest still
 * the 12 Nov Grupo Renfe resolution; none for the 23rd) and air list (newest
 * the 17N ones and ELA Bizkaia); SEMAF nº 2026-35 (17 Nov) still newest,
 * keeps the 23rd; e-Tauler 659191 (23N order) still active, not amended; SCF
 * (SCFCOM 38 still newest: the 19th stays called off); Metges de Catalunya
 * (18 Nov: "des del passat 28 d'octubre es troben en situació de vaga
 * indefinida", no call-off); SMU ("legalmente convocada del 16 al 27 de
 * noviembre", no call-off; its Barcelona march at 18:00 from Drassanes kept).
 * Not used: an unlisted Rodalies page for the 23rd (11_23_Vaga_23, not linked
 * from the service-alterations list, undated, its timetables the 17N PDFs,
 * naming a different caller than the Generalitat's order). Not readable: the
 * DOGC home and Renfe's press room (script pages; Treball's list, the e-Tauler
 * API and the Ministry's lists stand in for them).
 *
 * 20 Nov 2026 (afternoon): re-read (research_notes/x10/strikes-20nov-factpack.md).
 * NEW: SEMAF called off the 23 Nov strike at Grupo Renfe: "SEMAF ha procedido
 * a la desconvocatoria de la jornada de huelga prevista para el próximo 23 de
 * noviembre tras alcanzar un acuerdo" (nº 2026-38, 20/11/2026, datePublished
 * 01:04 CET); nº 2026-39 (same day) calls it an "Acuerdo de fin de huelga
 * (art. 8.2 RDLRT)". The entry "vaga-renfe-2026-11-23" is removed; the hub's
 * lead and the Renfe guide print the call-off from STRIKES_CALLED_OFF until
 * the 23rd has passed. No other rail call for the 23rd: the Ministry of
 * Transport's rail list (newest still the 12 Nov Grupo Renfe resolution for
 * the 17th), SCF (SCFCOM 39, 20 Nov: back to the collective agreement, no
 * strike), CCOO rail (Adif's works council ended the dispute on 18 Nov), SFF-
 * CGT (18 Nov: agreement "insuficiente", no new date), ALFERRO (newest 83/2026,
 * no strike). Renfe and Rodalies: no notice about the call-off found (Renfe's
 * press room is a script page; Rodalies' unlisted 23N page still showed the
 * strike, updated 19.11). Treball's list: newest entry still 17/11 (the 23rd's
 * order, e-Tauler 659191 still "ACTIU", not amended); the newest 100 e-Tauler
 * edicts (18-20 Nov) carry no strike order, so none yet for 26 Nov.
 * Unchanged: education 26 Nov (CGT Ensenyament's call of 18 Nov; USTEC·STEs,
 * 20 Nov: the mediation of the 19th failed, "Educació es presenta a la
 * mediació sense cap proposta per evitar la vaga del 26N"); Metges de
 * Catalunya (newest item 18 Nov, indefinite strike, no call-off); SMU
 * ("legalmente convocada del 16 al 27 de noviembre", no call-off).
 *
 * 21 Nov 2026 (~12:00 CET, Saturday): re-read (research_notes/x10/strikes-21nov-factpack.md).
 * Education 26 Nov: the mediation that the Departament d'Empresa i Treball
 * convened on the morning of Thursday 19 Nov between Educació and the unions
 * ended with no proposal, so the strike stays on: "El matí de dijous dia 19 de
 * novembre s'ha celebrat la mediació convocada pel Departament d'Empresa i
 * Treball [...] amb l'objectiu d'intentar evitar la vaga", Educació "incapaç
 * de presentar ni una sola proposta" (USTEC·STEs, 20/11/26, still its newest
 * item on the strike); now a fact of the entry, with that notice as a source.
 * Its minimum services are still not out: Treball's list (newest entry still
 * 17/11, the 23rd's order) and the newest 200 e-Tauler edicts (16-20 Nov; only
 * Treball/Vagues edicts 659191, 658922 and 658823; 659191 still "ACTIU", not
 * amended). Unchanged: CGT Ensenyament (newest 18 Nov, 26N call); Metges de
 * Catalunya (newest items 18 Nov: "des del passat 28 d'octubre es troben en
 * situació de vaga indefinida"); SMU (newest 19 Nov, "legalmente convocada del
 * 16 al 27 de noviembre"); SEMAF (newest item 20 Nov: an online assembly on
 * the 23rd about "los hechos conseguidos que han supuesto la desconvocatoria");
 * the Ministry of Transport's rail list (newest still the 12 Nov resolution
 * for the 17th) and air list (nothing new); Rodalies (no notice on its
 * alterations list; the unlisted 23N page still dated 19.11.2026), TMB and FGC
 * (no strike notice). No new strike for 21 Nov-5 Dec in Catalonia on Treball's
 * list, e-Tauler, the Ministry's lists or the BOE (21 Nov, núm. 290: no strike
 * order), nor on CCOO, UGT or CGT Catalunya's home pages.
 *
 * 22 Nov 2026 (13:20-13:40 CET, Sunday): re-read (docs/SEO_EXPERIMENTS.md,
 * "2026-11-22 — Strikes re-read (Sunday)"). Nothing changed on the sources, so
 * no copy changed: only the "checked on" dates moved to the 22nd. Education 26
 * Nov: still on (USTEC·STEs' newest strike item still the 20/11 notice on the
 * mediation; CGT Ensenyament's still the 18 Nov call) and its minimum services
 * still not out: Treball's list (newest entry still 17/11, the 23rd's order),
 * the newest 200 e-Tauler edicts (16-20 Nov, none published since; the only
 * strike edicts are still 659191, 658922 and 658823) and the DOGC (last issue núm.
 * 9799, Friday 20 Nov, none at the weekend; title search "garanteix" since 9
 * Nov: newest Ordre EMT/231/2026 of 16 Nov, the 23rd's Rodalies order, DOGC
 * 19/11; no education order). Doctors: SMU's strike notice says "comenzará a
 * las 08:00 horas del lunes 16 de noviembre de 2026 [...] cese total de la
 * actividad [...] La primera fase se extenderá desde ese momento hasta las
 * 08:00 horas del sábado 28 de noviembre de 2026", and the Generalitat's order
 * (e-Tauler 658823, still "ACTIU") "des de les 8.00h del dia 16 de novembre
 * fins les 8.00h del dia 28 de novembre": continuous, so Saturday 21 and Sunday
 * 22 are strike days and the entry's twelve dates stand; no call-off and no
 * second-phase notice (newest item 19 Nov). Metges de Catalunya: newest items
 * 18 Nov, home page still counts the days "en Vaga indefinida"; no agreement.
 * The 23rd: SEMAF's newest items still those of 20 Nov (call-off, analysis of
 * the agreement, online assembly on the 23rd); no new rail call on the
 * Ministry's rail list (newest still 12 Nov) or from SCF (SCFCOM 40, 21 Nov,
 * on its call-off agreement), SFF-CGT, ALFERRO or CCOO; Renfe's press room
 * (its news feed, readable today: newest item 17 Nov) and Rodalies
 * (alterations list: no strike notice; the unlisted 23N page still dated
 * 19.11.2026, still showing the strike) have published nothing about the
 * call-off; 659191 still "ACTIU", not amended. No new strike for 23 Nov-6 Dec
 * in Catalonia on Treball's list, e-Tauler, the DOGC, the Ministry's lists or
 * the BOE (21 Nov, núm. 290: no strike order; no issue on Sunday 22), nor on
 * TMB, FGC or CCOO, UGT and CGT Catalunya's home pages.
 *
 * 23 Nov 2026 (18:05-18:40 CET, Monday): re-read (docs/SEO_EXPERIMENTS.md,
 * "2026-11-23 — Strikes re-read (Monday)"). One source changed: the 26 Nov
 * education strike's minimum services are out. Treball's list now opens with
 * an entry dated 23/11/2026, "Servei essencial que presta el personal
 * funcionari i laboral docent i no docent, en els centres educatius públics, i
 * el personal de lleure educatiu a les escoles dins de Catalunya", linking
 * e-Tauler 660276 (published 23/11/2026, "ACTIU"): Ordre EMT/ /2026, de 23 de
 * novembre, signed by Miquel Sàmper that day. It names the calls of USTEC,
 * COS and La Intersindical (registered 13 Nov) and CGT (14 Nov) and sets one
 * member of the head team per school plus "un docent per cada 3 unitats o
 * aules" (infant, primary, secondary), 50% at special-needs schools, 33% at
 * llars d'infants, 50% of lunchtime, kitchen, before-school care, after-school,
 * camp-house and SEN support staff, and the Tarragona education complex. The
 * entry's minimum services are now "published" (text, msShort, advice); the
 * order is cited through Treball's list (e-Tauler withdraws its notices,
 * 21/12/2026 for this one; not in DOGC núm. 9800 of 23 Nov). Facts added: the
 * registered calls (from the order) and USTEC·STEs' march on the 26th (its
 * notice of 23 Nov: columns at 10:30 from Pl. Espanya and El Clot, march at
 * 12:30 from Pl. Tetuan). The strike stays on (USTEC·STEs, 23 Nov, "Tot el que
 * cal saber de la vaga del 26N"; CGT Ensenyament's agenda). Nothing else
 * changed: Metges de Catalunya (newest item 23 Nov, an aid for SISCAT staff;
 * the home-page counter still counts from data-start="2026-10-28", no end);
 * SMU's notice unchanged (to 08:00 on Sat 28 Nov), 658823 and 659191 still
 * "ACTIU", not amended; SEMAF's newest items still 20 Nov; the Ministry's rail
 * list (newest 12 Nov) and air list unchanged; Renfe's press room feed: one
 * new item (23 Nov, Gipuzkoa Cercanías timetable, not about the strike);
 * Rodalies' alterations list: no strike notice (newest 18/11/2026), the
 * unlisted 23N page still dated 19.11.2026. No new strike for 23 Nov-6 Dec on
 * Treball's list, e-Tauler, the DOGC (núm. 9800), the BOE (núm. 291) or the
 * Ministry's lists, nor on CCOO, UGT and CGT Catalunya's home pages.
 *
 * 24 Nov 2026 (morning, Tuesday): re-read (docs/SEO_EXPERIMENTS.md,
 * "2026-11-24 — Strikes re-read (Tuesday)"). One source changed: the 26 Nov
 * education order has its number. DOGC núm. 9801 of 24.11.2026 ("Altres
 * disposicions", Departament d'Empresa i Treball; read through the DOGC's
 * own API, documentId 1059945, CVE-DOGC-A-26327079-2026) publishes "ORDRE
 * EMT/237/2026, de 23 de novembre, per la qual es garanteix el servei
 * essencial que presta el personal funcionari i laboral docent i el personal
 * laboral no docent, en els centres educatius públics, i el personal de
 * lleure educatiu que presta serveis a les escoles dins l'àmbit territorial
 * de Catalunya"; same figures as the e-Tauler text read on the 23rd. Cited
 * now by its Portal Jurídic ELI (STRIKE_URLS.ordreEdu26), with Treball's list
 * kept. Treball's list: newest entry still that order (23/11/2026); e-Tauler
 * (newest 400 edicts): no new strike order; DOGC 9801 carries no other. The
 * strike stays on: USTEC·STEs' newest strike item is the 23 Nov one (marches
 * unchanged), CGT Ensenyament's newest is 18 Nov, no call-off on either;
 * COS's home page has no 26N text and La Intersindical's site did not answer.
 * Added: the students' strike of the same day (Sindicat d'Estudiants, 19 Nov,
 * and its notice for school heads), with what the LODE's art. 8 says about
 * pupils' collective decisions. Metges de Catalunya: newest items 23 and 24 Nov,
 * neither an agreement; counter still from 2026-10-28. SMU: newest 19/11, 16-27 Nov,
 * no call-off. Ministry rail list (newest 12 Nov) and air list unchanged;
 * SEMAF newest nº 2026-39 (20 Nov); SCF, SFF-CGT and ALFERRO: no new call;
 * Rodalies' alterations, TMB's notices and FGC's home page: no strike notice.
 * No new strike for 24 Nov-31 Dec in Catalonia on Treball's list, e-Tauler,
 * DOGC 9801, the BOE (núm. 292) or the Ministry's lists, nor on CCOO, UGT and
 * CGT Catalunya's home pages. New on the page: the day-by-day answer for the
 * next four days (`strikeDayAnswers`), for "el 25 de noviembre hay huelga",
 * "huelga 24 noviembre 2026", "mañana hay huelga", "vaga 27 novembre".
 *
 * 25 Nov 2026 (00:20-00:50 CET, Wednesday): re-read (docs/SEO_EXPERIMENTS.md,
 * "2026-11-25 — Strikes re-read (Wednesday)"). Nothing changes in this file's
 * entries. Treball's list: newest entry still the 26N school order (23/11/2026);
 * DOGC núm. 9802 (25 Nov) has no strike or essential-service order; e-Tauler
 * (newest 100 edicts, 23-24 Nov): none. USTEC·STEs (23 Nov): "USTEC·STEs
 * (IAC) impugnarem aquests serveis mínims abusius"; no court decision, no new
 * order, nothing on the ICS or the Departament's side: not printed (a union's
 * intention, not a fact about the strike). Metges de Catalunya: newest item
 * 24 Nov (a study), no agreement. SMU: newest page unchanged, notice 16-28 Nov.
 * Rail (SEMAF newest nº 2026-39, SCF SCFCOM 40, Ministry rail and air lists,
 * Rodalies, TMB, FGC): no new call. One new strike outside this hub's scope: see
 * the Spain hub (perfumery and cosmetics, 27 Nov, 23 Dec, 4 Jan, CCOO de
 * Catalunya's news of 24 Nov, about 7,000 workers in Catalonia, no public service).
 *
 * 25 Nov 2026 (10:05-10:25 CET), second re-read of the day, the eve of 26N (docs/SEO_EXPERIMENTS.md, "2026-11-25 — Strikes re-read for 26 Nov
 * (ci-fonts)"). Nothing changes in this file's entries. Treball's list: newest entry still the 26N school order (23/11/2026); e-Tauler 660276
 * "ACTIU", "esmena" empty (not amended), data_retirada 21/12/2026; e-Tauler newest 200 edicts (18-25 Nov): no other strike edict; DOGC núm. 9802 (25 Nov,
 * summary API): no strike or essential-service order, núm. 9803 not out; ORDRE EMT/237/2026 re-read in DOGC 9801 ("un docent per cada 3 unitats o
 * aules", "Barcelona, 23 de novembre de 2026"). USTEC·STEs home: newest strike item still 23/11 ("Tot el que cal saber de la vaga del 26N"), the
 * 24/11 item is on the stadium debt; its "impugnarem" text unchanged (no court decision). CGT Ensenyament: newest strike item 18 Nov, no
 * call-off. COS, La Intersindical, CNT: nothing on 26N. Sindicat d'Estudiants home page: "26N Vaga Educativa. Seguim lluitant per una educació
 * pública inclusiva, de qualitat i en català!". Educació's home and news list: nothing on the strike. Metges de Catalunya: newest item 24 Nov (a study),
 * counter data-start="2026-10-28", no end. Rodalies (alterations list: newest 18/11/2026, no strike), TMB (works only), FGC: no strike
 * notice. The reviewer's queued note is done: `pastFaq` (who / minimum services in the past tense) on the education entry, used only by the
 * education guide's past FAQ (strike-guides.ts `pastEducationFaq`, shown from 27 Nov).
 *
 * 26 Nov 2026 (06:20-07:00 CET, Thursday, the strike day): re-read (docs/SEO_EXPERIMENTS.md, "2026-11-26 — Strikes re-read on the 26N strike
 * day (ci-fonts)"). The education strike is on today; no source changed a fact. Treball's list: newest entry still the 26N school order
 * (23/11/2026); e-Tauler 660276 "ACTIU", "esmena" empty, data_retirada 21/12/2026; e-Tauler newest 300 edicts (17-25 Nov): no other strike edict.
 * DOGC núm. 9803 (26 Nov, summaryDOGC, 189 titles): no strike or essential-service order. ORDRE EMT/237/2026 re-read in DOGC 9801 (PDF: "un docent
 * per cada 3 unitats o aules", "Barcelona, 23 de novembre de 2026"). No court decision on these minimum services on any list read; USTEC·STEs'
 * "impugnarem" is still an intention (not printed); its newest strike item (25/11) restates the DOGC order. USTEC·STEs (23 Nov: 10:30 columns from
 * Pl. Espanya and El Clot, 12:30 march from Pl. Tetuan, unchanged), CGT Ensenyament (newest strike item 18 Nov, feed newest 24 Nov, no call-off; its
 * notice PDF: "de les 00:00 hores i fins les 24:00"), CNT (nothing on 26N), Sindicat d'Estudiants (home and notice unchanged), Educació (home:
 * nothing on the strike). COS and La Intersindical not read (www.cos.cat does not resolve; intersindical.cat: TLS name mismatch / 503); neither is
 * cited, their calls come from the order. Metges de Catalunya: newest item 25 Nov (a 25-N event), counter data-start="2026-10-28", no agreement.
 * SMU: notice PDF re-read ("hasta las 08:00 horas del sábado 28 de noviembre de 2026"), home and manifestations pages: no call-off. Rodalies, TMB,
 * FGC: no strike notice; Ministry rail list newest still 12 Nov; SEMAF's newest item is about Renfe's 4th collective agreement (no strike).
 * Copy: the education entry's `short` says "convocada / called" instead of "anunciada / announced" (the calls are registered; the strike is on).
 *
 * 27 Nov 2026 (02:45-03:40 CET, Friday, the day after 26N): re-read (docs/SEO_EXPERIMENTS.md, "2026-11-27 — Strikes re-read the day after 26N
 * (ci-fonts)"). The education strike of 26 Nov is past: as of today it is printed under past strikes and its guide uses `pastFaq`. Treball's list:
 * newest entry still the 26N school order (23/11/2026); e-Tauler 660276 (API): "esmena" empty, data_retirada 21/12/2026; e-Tauler newest 300 edicts
 * (20-27 Nov): no other strike edict. DOGC núm. 9804 (27 Nov, summary PDF, 486 lines): no strike or essential-service order (9803 was read on 26 Nov).
 * ORDRE EMT/237/2026 and EMT/209/2026 re-read in their DOGC PDFs (9801: «un docent per cada 3 unitats o aules»; 9780: «hemodiàlisi»). Every source
 * the education entry cites re-read (USTEC·STEs 28 Oct, 17, 20 and 23 Nov; CGT Ensenyament call, notice PDF «00:00 hores i fins les 24:00», joint
 * PDF; Sindicat d'Estudiants page and notice PDF; LODE art. 8): unchanged; no new item on 26-27 Nov about a further strike (USTEC newest 25 Nov,
 * CGT feed newest 24 Nov). CHANGED: Metges de Catalunya, 26 Nov: it proposes to the Govern a mediation and, if accepted, will put a temporary
 * suspension of the indefinite strike to its members; the strike goes on (counter data-start="2026-10-28"): added to "On és" with its note. SMU:
 * notice PDF «hasta las 08:00 horas del sábado 28 de noviembre de 2026», no call-off. Rodalies (newest alteration 18/11, no strike), TMB (no
 * strike notice), Ministry rail list (newest 12 Nov), SEMAF (newest nº 2026-39), SCF (SCFCOM 41, not a strike): no new call. FGC's home answered
 * 403 (it is a "where to check" link in the table, not a source of any fact).
 *
 * 29 Nov 2026 (01:45-02:10 CET, Sunday): re-read the day after the SMU strike's first phase ended (08:00 on 28 Nov). It moves to "past
 * strikes". SMU: notice PDF «La primera fase se extenderá desde ese momento hasta las 08:00 horas del sábado 28 de noviembre de 2026» and «La
 * fecha de inicio y la duración de cada fase posterior se comunicarán [...] con una antelación mínima de diez días naturales» (added to its
 * facts); documentation page: only the notices «Presentado el 4 de noviembre» and the regional orders, no new phase; medicosunidos.es home and
 * huelgamedica.es (feed newest 26 Nov, an article on on-call hours): no new phase, no call-off. So nothing of SMU before about 9 Dec at the
 * earliest, and only with a new notice. Metges de Catalunya: news list newest 26 Nov (the parties' answers for the 29-N election; the
 * mediation proposal); home and the 26 Nov item re-read: no suspension yet, strike goes on ("On és" moved to 29 Nov). Treball's list: newest
 * entry 23/11/2026 (education), nothing new. DOGC: newest issue still núm. 9804 (27 Nov; summaryLastPublishedDOGC), no weekend issue.
 * Rodalies (newest alteration 18/11/2026), TMB (no strike notice), Ministry rail list (newest 12 Nov), SEMAF (newest the call-off analysis
 * nº 2026-39), SCF (newest SCFCOM 42 «Nuevos permisos», not a strike): no new call for 30 Nov-14 Dec. Ministry air list: a new Outsmart
 * resolution (Barajas, from 1 Dec; Spain calendar only); nothing new for Groundforce at El Prat, whose resolution ends on 30 Nov (re-read 1 Dec).
 *
 * 1 Dec 2026 (20:37-20:48 CET, Tuesday): re-read (worker 23A; research_notes/strikes-1dec-factpack.md; docs/SEO_EXPERIMENTS.md, "2026-12-01 —
 * Strikes: intake runbook, Spain hub by sector and community, news-piece mechanism"). No entry changed. Metges de Catalunya: news list newest
 * 30 Nov («Pel que fa a la vaga mèdica indefinida, el dirigent sindical ha reclamat que Salut assumeixi la responsabilitat de negociar»), the
 * 26 Nov mediation proposal still the newest on the strike, no suspension; home counter data-start="2026-10-28", no end; the call and strike
 * items and ORDRE EMT/209/2026 (DOGC PDF, documentId 1057653: «hemodiàlisi») re-fetched. Treball's list: newest entry still 23/11/2026.
 * e-Tauler (newest 200 edicts, 26 Nov-1 Dec): no strike edict. DOGC núm. 9805 (30 Nov) carries ORDRE EMT/244/2026, de 27 de novembre: an
 * indefinite strike from 7:30 on 1 Dec at Cobra, Instalaciones y Servicios, SAU (maintenance of the medium- and low-voltage grid, polígon
 * Molí dels Frares; «Un 33% del servei habitual per resoldre les avaries urgents»): left out, like Semillas Batlle and Parc de Salut Mar
 * before it (no traveller, patient or family would notice it). DOGC núm. 9806 (1 Dec): no strike order. CCOO de Catalunya's Vileda stoppages
 * (Parets del Vallès, 13:00-15:00 on 1, 3, 10, 15 and 17 Dec): a factory, organiser only, left out. Rodalies (newest alteration 01/12/2026,
 * works on the R2 Nord and R11), TMB, FGC (home answers 200 again), Educació and ICS home pages: no strike notice. USTEC·STEs (newest strike
 * items 25-26 Nov), UGT and CGT Catalunya: nothing new. SEMAF, SCF, the Ministry's rail list (newest 12 Nov): no new call. No new strike in
 * Catalonia for 1-31 Dec 2026 on these sources.
 *
 * 2 Dec 2026 (11:40-11:55 CET, Wednesday): re-read (worker 27C, ci-fonts; docs/SEO_EXPERIMENTS.md, "2026-12-02 — 27C re-reads"). No entry
 * changed. Metges de Catalunya: news list newest still 30 Nov (Lleonart), the 26 Nov mediation proposal still the newest on the strike, no
 * suspension; home counter data-start="2026-10-28", no end. Treball's list: newest entry still 23/11/2026. DOGC núm. 9807 (2 Dec, 115
 * titles): no strike or essential-service order. e-Tauler (newest 100 edicts): no strike edict. Rodalies (newest alteration 01/12/2026,
 * works), FGC: no strike notice. USTEC·STEs (newest strike items 25-26 Nov), CCOO de Catalunya (newest 1 Dec: Vileda, a factory, left out),
 * UGT and CGT Catalunya: nothing new. SEMAF (newest nº 2026-56), SCF, the Ministry's rail list (newest 12 Nov) and air list (no El Prat
 * resolution after Groundforce's ended on 30 Nov): no new call. No new strike in Catalonia for 2-31 Dec 2026 on these sources.
 */
export const STRIKES_AS_OF: string = "2026-12-02";

/**
 * The day the facts on the page were last read on the sources. Every "fonts
 * revisades / fuentes revisadas / checked on" line prints this date (through
 * `checkedOn`), never STRIKES_AS_OF: a timer that moves the as-of day without
 * a re-read must not make the page claim one. Typed as string so a test that
 * compares the two never narrows it to `never`.
 */
export const STRIKES_VERIFIED: string = "2026-12-02";

/** The date a "checked on" line may claim for a page built as of `asOf`: the last re-read, never later than the as-of day. */
export function checkedOn(asOf: string, verified: string = STRIKES_VERIFIED): string {
  return verified < asOf ? verified : asOf;
}

export type StrikeScope = "general" | "rail" | "transport" | "education" | "health" | "other";

/**
 * pending: not published yet (only allowed while the strike is upcoming).
 * published: the order or the operator's notice is out; `text` says what it set.
 * none: the strike passed, or was called off, with nothing to publish; `text` says which.
 */
export type MinimumServicesStatus = "pending" | "published" | "none";

export interface StrikeSource {
  name: string;
  url: string;
  publisher: string;
}

/** The services a traveller, patient or family would notice; one row each in the "what runs" table. */
export type ServiceKey = "rodalies" | "longDistance" | "metroBus" | "fgcTram" | "health" | "schools";

export const SERVICE_KEYS: ServiceKey[] = ["rodalies", "metroBus", "fgcTram", "longDistance", "health", "schools"];

export interface Strike {
  /** Stable anchor for the dated section, e.g. "vaga-general-2026-11-11". */
  id: string;
  /** Every day of strike action (ISO, Catalan civil date), ascending. An indefinite strike lists its first day only. */
  dates: string[];
  /**
   * An indefinite strike: it began on `dates[0]` and has no last day. It is in
   * progress until `endedOn` is set to the day it was called off or ended.
   */
  indefinite?: { endedOn?: string };
  scope: StrikeScope;
  /** What it touches, for the "what runs" table. */
  affects: ServiceKey[];
  /** What it is, after the date in the heading. Tense-neutral. */
  title: Record<Locale, string>;
  /** One phrase for the lead and the key facts. */
  short: Record<Locale, string>;
  /** Shortest name for the meta description, e.g. "Renfe el 29 d'octubre". */
  label: Record<Locale, string>;
  /** Who called it, when, who is called out. Tense-neutral list items. */
  facts: Record<Locale, string[]>;
  minimumServices: {
    status: MinimumServicesStatus;
    /** One line for the key facts. */
    msShort: Record<Locale, string>;
    /** Who sets them and what is published (or that nothing is yet). */
    text: Record<Locale, string>;
  };
  /**
   * 17 Nov 2026: what the entry means on one of its days, when that day differs
   * from the entry as a whole (the 19 Nov rail day is Adif only, so the 17th's
   * Rodalies figures must not be read as the 19th's). The lead's "today" and
   * "tomorrow" lines and the Renfe guide's lead print it instead of the title
   * and `msShort`. ISO day → one sentence per language, no trailing full stop.
   */
  dayNotes?: Partial<Record<string, Record<Locale, string>>>;
  /**
   * 25 Nov 2026: past-tense variants of the two present-tense strings the guide's FAQ reuses ("Qui la convoca" and the minimum-services
   * text: "Els fixa", "crida"). Used only by the FAQ a guide prints once the strike has passed (`pastEducationFaq`, from 27 Nov); the page
   * and the hub keep the present-tense `facts` and `minimumServices.text`. `who` is the "called by" fact without its label, capitalised.
   */
  pastFaq?: { who: Record<Locale, string>; ms: Record<Locale, string> };
  /** Advice printed only while the strike is upcoming. */
  advice: Record<Locale, string[]>;
  sources: StrikeSource[];
  /**
   * The strike's own guide (strike-guides.ts), rendered from this entry. The
   * hub's section links to it; editing the entry updates both pages, and
   * `?only=strikes` republishes both.
   */
  guide?: B2Key;
}

export const STRIKE_URLS = {
  dogc: "https://dogc.gencat.cat/ca/",
  rodaliesStatus: "https://rodalies.gencat.cat/ca/alteracions_del_servei/",
  rodalies29: "https://rodalies.gencat.cat/ca/detalls/article/10_19_Vaga_29",
  renfe: "https://www.renfe.com/es/es",
  ouigo: "https://www.ouigo.com/es/",
  ouigoStrike: "https://www.ouigo.com/es/servicios-minimos-huelga",
  tmb: "https://www.tmb.cat/ca/transport-barcelona/avisos-servei",
  fgc: "https://www.fgc.cat/",
  aena: "https://www.aena.es/es/infovuelos.html",
  semaf29: "https://www.semaf.org/informaciones/huelga-grupo-renfe-29-octubre/",
  semaf1012: "https://www.semaf.org/informaciones/semaf-continua-convocando-huelgas-10-12-noviembre/",
  // SEMAF nº 2026-52 (2 Nov 2026): keeps the 10 and 12 Nov strikes, still no hours.
  semaf52: "https://www.semaf.org/informaciones/cumplimiento-inmediato-compromisos-seguridad/",
  // Ordres EMT/210/2026 and EMT/209/2026 (DOGC núm. 9780, 26 Oct 2026), by their ELI.
  ordreRenfe29: "https://portaljuridic.gencat.cat/eli/es-ct/o/2026/10/22/emt210/dof/cat/html",
  // 5 Nov 2026: the two orders signed that day, on e-Tauler until the DOGC prints them with a number (then swap to the ELI link).
  ordreRenfe1012: "https://tauler.seu-e.cat/detall?idEns=1&idEdicte=657097",
  ordre11n: "https://tauler.seu-e.cat/detall?idEns=1&idEdicte=657102",
  // 13 Nov 2026: Ordre EMT/ /2026 of 12 Nov (signed by the conseller Miquel Sàmper), Rodalies and regional trains on 17 Nov; e-Tauler until the DOGC numbers it.
  ordreRenfe17: "https://tauler.seu-e.cat/detall?idEns=1&idEdicte=658536",
  // 16 Nov 2026 (read that day): the 17 Nov strike's orders and notices.
  // Rodalies' notice (updated 14 Nov): 66 % / 33 % and a minimum-service timetable PDF per line.
  rodalies17: "https://rodalies.gencat.cat/ca/detalls/article/11_17_Vaga_17",
  // Ministry of Transport, resolution of 12 Nov 2026 (signed 17:42), Grupo Renfe on 17 Nov; on its rail list.
  ministryRenfe17: "https://cdn.transportes.gob.es/portal-web-transportes/transporte-terrestre/servicios-minimos/20261117-resolucion-ssmm_renfe_vi-1.pdf",
  // Renfe, 14 Nov 2026: "Establecidos los servicios mínimos para la huelga convocada para el 17 de noviembre en el Grupo Renfe".
  renfe17: "https://grupo.renfe.com/es/es/sala-de-prensa/noticias/2026/11/establecidos-los-servicios-minimos-para-la-huelga-del-17-de-noviembre",
  // Ministry of Transport, resolutions of 13 Nov 2026 for Iryo (Intermodalidad de Levante) and Ouigo on 17 Nov (listed on its air page).
  iryo17: "https://cdn.transportes.gob.es/portal-web-transportes/aereo/huelga-servicios-minimos/2026/20261117_resolucion_ssmm_iryo_17nv1__vi.pdf",
  ouigo17: "https://cdn.transportes.gob.es/portal-web-transportes/aereo/huelga-servicios-minimos/2026/20261117_resolucion_ssmm_ouigo_17nv1_vi.pdf",
  // Basque Government, order of 13 Nov 2026: Renfe Cercanías Bilbao and San Sebastián on 17 Nov (RD 368/2024 transfer).
  euskadi17: "https://www.euskadi.eus/contenidos/informacion/ordenes_servicios_minimos/es_servmin/2026.11.13-Orden-SSMM-GRUPO-RENFE.pdf",
  // SEMAF nº 2026-33, 14 Nov 2026: "Se mantienen los paros convocados para el día 17 [...] así como la jornada trasladada al día 23".
  semaf33: "https://www.semaf.org/informaciones/reunion-de-trabajo-con-el-ministerio-de-transportes-las-movilizaciones-por-la-seguridad-continuan/",
  // CCOO rail sector, 12 Nov 2026: "La huelga del 17 de noviembre sigue siendo necesaria".
  ccooRail17Still: "https://ferroviario.fsc.ccoo.es/noticia:772249--Avances_en_seguridad_y_derechos_que_deben_notarse_en_el_trabajo",
  // SCF nº 35, 12 Nov 2026: "Los próximos días 17 y 19 de noviembre, SCF tiene convocados periodos de huelga para el personal de Circulación".
  scf35: "https://www.scf.es/scfcom35/",
  // SCF nº 37, 16 Nov 2026: "SCF llama a la huelga a todas las personas que no tengan servicios mínimos fijados" (17 and 19 Nov).
  scf37: "https://www.scf.es/com37/",
  // SCF nº 38, 17 Nov 2026 (22:25; read 18 Nov): "SCF ha acordado la desconvocatoria para el día 19" (call-off agreement PDF linked from it).
  scf38: "https://www.scf.es/com38/",
  // SEMAF nº 2026-35, 17 Nov 2026 (read 18 Nov): "afrontamos el 23 de noviembre como la próxima jornada de movilización".
  semaf35: "https://www.semaf.org/informaciones/semaf-continua-conflictividad-23-noviembre/",
  // 17 Nov 2026 (~16:30, read that day; e-Tauler is a script page: the title, the 16 Nov date and the figures were read on its API,
  // /api/edictes/659191, and in the signed PDF): Ordre EMT/ /2026 of 16 Nov (Miquel Sàmper), Rodalies and regional trains on 23 Nov,
  // SEMAF at Grupo Renfe, "de 0.01 a 23.59 hores", "tot el col·lectiu de maquinistes", 66 % at peak (06:00-09:30, 17:00-20:30), 33 % the
  // rest. Listed on Treball's page on 17 Nov. e-Tauler until the DOGC numbers it.
  ordreRenfe23: "https://tauler.seu-e.cat/detall?idEns=1&idEdicte=659191",
  // SEMAF nº 2026-34, 16 Nov 2026: "Se mantienen los paros convocados para mañana día 17 [...] así como la jornada trasladada al día 23".
  semaf34: "https://www.semaf.org/informaciones/fuerza-colectivo-resultados/",
  // SEMAF nº 2026-38, 20 Nov 2026 (datePublished 2026-11-20T01:04:56+01:00; read 20 Nov): "SEMAF ha procedido a la desconvocatoria
  // de la jornada de huelga prevista para el próximo 23 de noviembre tras alcanzar un acuerdo [...]".
  semaf38: "https://www.semaf.org/informaciones/desconvocamos-la-huelga-del-23-de-noviembre-tras-conseguir-todas-las-reivindicaciones/",
  // SEMAF nº 2026-39, 20 Nov 2026 (read that day): its analysis of the call-off agreement, an "Acuerdo de fin de huelga (art. 8.2 RDLRT)".
  semaf39: "https://www.semaf.org/informaciones/analisis-acuerdo-desconvocatoria-semaf/",
  // USTEC·STEs, 17 Nov 2026 (the unitary 21N manifesto, also on cgtensenyament.cat that day): "Fem una crida a omplir els carrers de
  // Barcelona el dissabte 21 de novembre, a les 12 h, a la plaça d'Urquinaona."
  ustec21n: "https://www.sindicat.net/2026/11/17/defensem-una-educacio-publica-inclusiva-democratica-i-en-catala/",
  // 17 Nov 2026 (read that day): Sindicato Médicos Unidos, doctors' strike 08:00 16 Nov to 08:00 28 Nov.
  smuNotice: "https://cdn.medicosunidos.es/huelga-2026-16N/Preavisos/_ESTATAL.pdf",
  smuDocs: "https://medicosunidos.es/documentacion-convocatoria/",
  smuMarches: "https://medicosunidos.es/manifestaciones/",
  semafCuerpo: "https://www.semaf.org/informaciones/encuentro-con-el-ministro-carlos-cuerpo-ni-una-tragedia-mas/",
  // SEMAF, 10 Nov 2026 (read 11 Nov): the 12 Nov stoppages replaced by a new strike on 23 Nov; 17 Nov kept "en todo el sector".
  semaf23: "https://www.semaf.org/informaciones/primer-real-decreto-ley-aprobado-semaf-mueve-el-paro-del-12-al-23-de-noviembre-para-facilitar-la-negociacion-sin-levantar-la-presion/",
  semafOuigo: "https://www.semaf.org/informaciones/ouigo-firma-todas-reivindicaciones/",
  alferro80: "https://www.alferro.org/comunicado/comunicado-80-2026-modificacion-de-las-fechas-de-huelga-de-noviembre-de-2026/",
  scfAdif: "https://www.scf.es/com33/",
  renfeSemaf1012: "https://grupo.renfe.com/es/es/sala-de-prensa/noticias/2026/11/establecidos-los-servicios-minimos-para-la-huelga-convocada-por-semaf",
  ordreMetges: "https://portaljuridic.gencat.cat/eli/es-ct/o/2026/10/22/emt209/dof/cat/html",
  ministryRail: "https://www.transportes.gob.es/transporte-terrestre/resoluciones-de-servicios-minimos-ferroviarios",
  ouigoResolution: "https://cdn.transportes.gob.es/portal-web-transportes/transporte-terrestre/servicios-minimos/resolucion-20261027-ssmm_ouigo.pdf",
  // Ministry of Transport, 28 Sep 2026: Groundforce BCN (CGT) at El Prat, in force 1 Oct to 30 Nov 2026. 1 Dec 2026 (20C): the air list
  // still ends at «hasta el 30 de noviembre de 2026» and carries no new Groundforce resolution; the airports paragraph says so in the past tense.
  groundforce: "https://cdn.transportes.gob.es/portal-web-transportes/aereo/huelga-servicios-minimos/49_26-10-01----resolucion-ssmm-huelga-groundforce-bcn_vi.pdf",
  metgesStrike: "https://metgesdecatalunya.cat/ca/actualitat/noticies/mc-prou-dexcuses-salut-pot-negociar-si-vol-i-fins-ara-no-ha-volgut",
  metgesCall: "https://metgesdecatalunya.cat/ca/actualitat/noticies/els-sindicats-medics-acorden-iniciar-la-vaga-indefinida-de-facultatius-el-proper-28-doctubre",
  metgesNews: "https://metgesdecatalunya.cat/ca/actualitat/noticies",
  /**
   * Metges de Catalunya, dijous 26 Nov 2026 (read 27 Nov 2026, ~02:58 CET; HTTP 200): «Metges de Catalunya (MC) ha llançat una proposta al president
   * de la Generalitat, Salvador Illa, i a la consellera de Salut, Olga Pané, per posar en suspens la vaga mèdica indefinida»; «l'establiment d'una
   * mediació especialitzada en conflictes»; «en cas que l'executiu accepti la proposta, la direcció de MC plantejarà als seus afiliats la suspensió
   * temporal de la vaga».
   */
  metgesMediation: "https://metgesdecatalunya.cat/ca/actualitat/noticies/metges-de-catalunya-proposa-al-govern-suspendre-la-vaga-indefinida-si-accepta-una-mediacio",
  treballMs: "https://treball.gencat.cat/ca/ambits/relacions_laborals/vagues/serveis-minims/",
  ccooRegistered: "https://www.ccoo.es/noticia:770401",
  ccooCall: "https://www.ccoo.es/noticia:769574--Convocamos_huelga_general_para_el_11_de_noviembre",
  ugt: "https://www.ugt.es/huelga-general-11-noviembre",
  ccooCatalunya: "https://11n.cat/",
  ugtCatalunya: "https://www.ugt.cat/vaga-general-11n/",
  ugtCatalunyaCall: "https://www.ugt.cat/l11-n-vaga-general-per-uns-salaris-dignes-un-habitatge-assequible-i-una-vida-millor/",
  cgtCatalunya: "https://cgtcatalunya.cat/11n-cgt-convoca-vaga-general/",
  ustec: "https://www.sindicat.net/2026/10/09/ratifiquem-la-vaga-general-de-l11-de-novembre-sense-casa-no-hi-ha-educacio-per-una-educacio-publica-de-qualitat-i-en-catala/",
  ustec26: "https://www.sindicat.net/2026/10/28/aquest-novembre-blindem-la-publica/",
  cgtEns26: "https://www.cgtensenyament.cat/al-novembre-tornem-al-carrer-el-conflicte-educatiu-segueix-viu/",
  // Joint press release of 28 Oct 2026 (USTEC-STEs, CGT, La Intersindical, COS, CNT and the Assemblea Educativa de Catalunya).
  edu26Joint: "https://www.cgtensenyament.cat/wp-content/uploads/2026/10/NdP-US-i-AEC-28octubre26.pdf",
  // CGT Ensenyament, 18 Nov 2026 (read 19 Nov): "El pròxim dijous 26 de novembre us convoquem a la vaga juntament amb l'Assemblea
  // Educativa de Catalunya i els sindicats CNT, COS, Intersindical i USTEC"; links its strike notice (cgtEns26Notice).
  cgtEns26Call: "https://www.cgtensenyament.cat/vaga-educativa-26-de-novembre/",
  // CGT's strike notice to the Departament d'Empresa i Treball (PDF linked from cgtEns26Call): "Tota Catalunya", "El 26 de novembre de
  // 2026 de les 00:00 hores i fins les 24:00 hores", "exclusivament durant la jornada laboral de cada professional"; groups on pp. 3-4.
  cgtEns26Notice: "https://www.cgtensenyament.cat/wp-content/uploads/2026/11/vaga-26N-CGT-2.pdf",
  // USTEC·STEs, 20 Nov 2026 (read 21 Nov): the mediation of Thursday 19 Nov ended with no proposal: "El matí de dijous dia 19 de novembre
  // s'ha celebrat la mediació convocada pel Departament d'Empresa i Treball [...] amb l'objectiu d'intentar evitar la vaga"; the
  // Administration "incapaç de presentar ni una sola proposta".
  ustecMediation26: "https://www.sindicat.net/2026/11/20/educacio-es-presenta-a-la-mediacio-sense-proposta-per-evitar-la-vaga-del-26n/",
  // 23 Nov 2026 (read that day, ~18:10 CET; e-Tauler API /api/edictes/660276, published 23/11/2026, "ACTIU", and the signed PDF, signed
  // by Miquel Sàmper on 23/11/2026): Ordre EMT/ /2026, de 23 de novembre, the 26N education minimum services. Calls registered by USTEC,
  // COS and La Intersindical (13 Nov) and CGT (14 Nov). Art. 1: "Una persona de l'equip directiu per cada centre [...] Per a
  // l'ensenyament infantil, de primària i secundària: un docent per cada 3 unitats o aules. Per a l'educació especial: 50% de les
  // plantilles dels centres. Per a les llars d'infants: 33% de les plantilles." b) "50% del personal de monitoratge de menjador, del
  // servei de cuina, del servei d'acollida, del servei d'extraescolars, de les cases de colònies i del servei d'atenció a l'alumnat amb
  // necessitats educatives especials". Listed on Treball's page with the date 23/11/2026.
  // 24 Nov 2026 (read that day, ~10:30 CET): numbered and published. DOGC núm. 9801, 24.11.2026 (DOGC API documentDOGC, documentId
  // 1059945, CVE-DOGC-A-26327079-2026): "ORDRE EMT/237/2026, de 23 de novembre, per la qual es garanteix el servei essencial que presta
  // el personal funcionari i laboral docent i el personal laboral no docent, en els centres educatius públics, i el personal de lleure
  // educatiu que presta serveis a les escoles dins l'àmbit territorial de Catalunya". The ELI below resolves to that text ("un docent
  // per cada 3 unitats o aules"; "Barcelona, 23 de novembre de 2026", Miquel Sàmper i Rodríguez).
  ordreEdu26: "https://portaljuridic.gencat.cat/eli/es-ct/o/2026/11/23/emt237/dof/cat/html",
  // Sindicat d'Estudiants, 19 Nov 2026 (read 24 Nov): "26N Vaga d'estudiants i de treballadores de l'ensenyament"; "Manifestació
  // unitària a Barcelona: 12.30h Plaça Tetuan | Cita del bloc del Sindicat d'Estudiants a les 11.45h a la cantonada de Tetuan amb
  // Passeig Sant Joan".
  students26: "https://www.sindicatdestudiants.net/index.php/noticies/obrers-i-estudiants-units-i-endavant/26n-vaga-educativa-seguim-lluitant-per-una-educacio-publica-inclusiva-de-qualitat-i-en-catala",
  // Its notice for school heads (PDF, read 24 Nov): "us comuniquem la decisió col·lectiva dels i les alumnes del centre de convocar una
  // vaga d'estudiants a l'institut per al proper 26 de novembre de 2026 que durarà la jornada lectiva d'aquell dia, tant al matí com a
  // la tarda"; "Barcelona, 19 de novembre de 2026".
  students26Notice: "https://www.sindicatdestudiants.net/images/2026/novembre/comunicaciooficial_vaga26N2026.pdf",
  // LODE (Ley Orgánica 8/1985), art. 8, consolidated text (read 24 Nov): "las decisiones colectivas que adopte el alumnado, a partir del
  // tercer curso de educación secundaria obligatoria, con respecto a la asistencia a clase no tendrán la consideración de faltas de
  // conducta ni serán objeto de sanción, cuando estas hayan sido resultado del ejercicio del derecho de reunión y sean comunicadas
  // previamente a la dirección del centro."
  lode: "https://www.boe.es/buscar/act.php?id=BOE-A-1985-12978",
  // USTEC·STEs, 23 Nov 2026 (read that day): "Manifestacions a Barcelona 10:30 h · Columnes des de Pl. Espanya i El Clot. 12:30 h ·
  // Manifestació des de Pl. Tetuan."
  ustec26All: "https://www.sindicat.net/2026/11/23/tot-el-que-cal-saber-de-la-vaga-del-26n/",
  constitution: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229",
  rdl17: "https://www.boe.es/buscar/act.php?id=BOE-A-1977-6061",
  emt201: "https://portaljuridic.gencat.cat/eli/es-ct/o/2024/09/25/emt201/dof/cat/html",
  emt38: "https://portaljuridic.gencat.cat/eli/es-ct/o/2024/03/05/emt38/dof/cat/html",
  decret120: "https://portaljuridic.gencat.cat/eli/es-ct/d/1995/03/24/120/dof/cat/html",
} as const;

const U = STRIKE_URLS;
const link = (href: string, label: string) => `[${label}](${href})`;

const OUIGO_RESOLUTION_NAME =
  "Resolución de 27 de octubre de 2026: servicios mínimos durante la huelga convocada por SEMAF en OUIGO España (30 de octubre, 2, 6 y 9 de noviembre, 4 y 8 de diciembre)";

/* -------------------------------------------------------------------------- */
/* The strikes                                                                */
/* -------------------------------------------------------------------------- */

export const STRIKES: Strike[] = [
  {
    id: "vaga-renfe-2026-10-29",
    dates: ["2026-10-29"],
    scope: "rail",
    affects: ["rodalies", "longDistance"],
    title: {
      ca: "vaga de maquinistes del Grup Renfe (SEMAF)",
      es: "huelga de maquinistas del Grupo Renfe (SEMAF)",
      en: "Renfe train drivers' strike (SEMAF)",
    },
    short: {
      ca: "vaga de maquinistes de Renfe, que afecta Rodalies",
      es: "huelga de maquinistas de Renfe, que afecta a Rodalies",
      en: "Renfe train drivers' strike, which affects Rodalies",
    },
    label: { ca: "Renfe el 29 d'octubre", es: "Renfe el 29 de octubre", en: "Renfe on 29 October" },
    facts: {
      ca: [
        "**Convocatòria:** el sindicat de maquinistes SEMAF, que la va anunciar el 16 d'octubre de 2026.",
        "**Horari:** de les 00.01 a les 23.59 h.",
        "**Qui hi està cridat:** el personal de conducció de totes les empreses del Grup Renfe, a tot l'Estat. El metro, els autobusos, el tramvia i FGC no formen part de la convocatòria.",
      ],
      es: [
        "**Convocatoria:** el sindicato de maquinistas SEMAF, que la anunció el 16 de octubre de 2026.",
        "**Horario:** de 00.01 a 23.59 h.",
        "**A quién llama:** al personal de conducción de todas las empresas del Grupo Renfe, en toda España. El metro, los autobuses, el tranvía y FGC no forman parte de la convocatoria.",
      ],
      en: [
        "**Called by:** the train drivers' union SEMAF, which announced it on 16 October 2026.",
        "**Hours:** 00:01 to 23:59.",
        "**Who is called out:** drivers at every Renfe Group company, across Spain. The metro, buses, tram and FGC are not part of it.",
      ],
    },
    minimumServices: {
      status: "published",
      msShort: {
        ca: "Serveis mínims publicats: a Rodalies, el 66% en hora punta i el 33% la resta del dia",
        es: "Servicios mínimos publicados: en Rodalies, el 66% en hora punta y el 33% el resto del día",
        en: "Minimum services published: Rodalies runs 66% at peak times and 33% the rest of the day",
      },
      text: {
        ca: `A **Rodalies de Catalunya**, incloses les línies regionals, el servei es fa amb els serveis mínims que fixa ${link(U.ordreRenfe29, "l'Ordre EMT/210/2026 del Departament d'Empresa i Treball")}, del 22 d'octubre de 2026: el **66% del servei habitual en hora punta** i el **33% la resta del dia**, segons també ${link(U.rodalies29, "l'avís de Rodalies")} actualitzat el 26 d'octubre de 2026, que enllaça l'horari de serveis mínims de cada línia. Per als altres trens de Renfe (alta velocitat, llarga i mitjana distància), Renfe té un avís de serveis mínims a ${link(U.renfe, "renfe.com")}.`,
        es: `En **Rodalies de Catalunya**, incluidas las líneas regionales, el servicio se presta con los servicios mínimos que fija ${link(U.ordreRenfe29, "la Ordre EMT/210/2026 del Departament d'Empresa i Treball")}, del 22 de octubre de 2026: el **66% del servicio habitual en hora punta** y el **33% el resto del día**, según también ${link(U.rodalies29, "el aviso de Rodalies")} actualizado el 26 de octubre de 2026, que enlaza el horario de servicios mínimos de cada línea. Para los demás trenes de Renfe (alta velocidad, larga y media distancia), Renfe tiene un aviso de servicios mínimos en ${link(U.renfe, "renfe.com")}.`,
        en: `On **Rodalies de Catalunya**, regional lines included, trains run to the minimum services set by ${link(U.ordreRenfe29, "Order EMT/210/2026 of the Generalitat's Department of Business and Labour")}, of 22 October 2026: **66% of the usual service at peak times** and **33% for the rest of the day**, as ${link(U.rodalies29, "Rodalies' notice")} (updated 26 October 2026) also says, which links a minimum-service timetable for every line. For Renfe's other trains (high-speed, long and medium distance), Renfe carries a minimum-services notice on ${link(U.renfe, "renfe.com")}.`,
      },
    },
    advice: {
      ca: [
        `Abans de sortir, mira l'horari de serveis mínims de la teva línia a l'avís de Rodalies i, el mateix dia, ${link(U.rodaliesStatus, "l'estat del servei")}: Renfe avisa que la freqüència de pas pot canviar al llarg de la jornada.`,
        "Si pots, viatja fora de l'hora punta o fes el trajecte amb metro, FGC o autobús interurbà, que no són a la convocatòria.",
      ],
      es: [
        `Antes de salir, mira el horario de servicios mínimos de tu línea en el aviso de Rodalies y, el mismo día, ${link(U.rodaliesStatus, "el estado del servicio")}: Renfe advierte de que la frecuencia de paso puede cambiar a lo largo de la jornada.`,
        "Si puedes, viaja fuera de la hora punta o haz el trayecto en metro, FGC o autobús interurbano, que no están en la convocatoria.",
      ],
      en: [
        `Before you set off, check your line's minimum-service timetable in the Rodalies notice and, on the day, ${link(U.rodaliesStatus, "the live service status")}: Renfe warns that frequencies may change during the day.`,
        "If you can, travel outside the peak, or use the metro, FGC or an interurban bus instead: none of them is part of this strike.",
      ],
    },
    sources: [
      { name: "SEMAF convoca huelga en el Grupo Renfe para el 29 de octubre", url: U.semaf29, publisher: "SEMAF" },
      { name: "Convocatòria de vaga del dijous 29 d'octubre", url: U.rodalies29, publisher: "Rodalies de Catalunya" },
      { name: "Ordre EMT/210/2026, de 22 d'octubre: servei essencial de transport de viatgers per ferrocarril (rodalies i regionals) del Grupo Renfe (DOGC núm. 9780, 26/10/2026)", url: U.ordreRenfe29, publisher: "DOGC" },
      { name: "Renfe: avisos de servicios mínimos", url: U.renfe, publisher: "Renfe" },
    ],
  },
  {
    id: "vaga-metges-2026-10-28",
    dates: ["2026-10-28"],
    indefinite: {},
    scope: "health",
    affects: ["health"],
    title: {
      ca: "vaga indefinida de metges (Metges de Catalunya)",
      es: "huelga indefinida de médicos (Metges de Catalunya)",
      en: "indefinite doctors' strike (Metges de Catalunya)",
    },
    short: {
      ca: "vaga indefinida de metges a la sanitat pública i concertada, que continua: urgències i unitats especials funcionen",
      es: "huelga indefinida de médicos en la sanidad pública y concertada, que continúa: urgencias y unidades especiales funcionan",
      en: "indefinite doctors' strike in public and publicly funded healthcare, still on: A&E and special units keep running",
    },
    label: { ca: "metges des del 28 d'octubre", es: "médicos desde el 28 de octubre", en: "doctors since 28 October" },
    facts: {
      ca: [
        "**Convocatòria:** el sindicat Metges de Catalunya (MC), que la va registrar el 15 de setembre de 2026. Els sindicats mèdics de tot l'Estat havien acordat començar una vaga indefinida el 28 d'octubre, i MC la fa a Catalunya.",
        "**Des de quan:** des de les 8.00 h del dimecres 28 d'octubre de 2026, sense data de final. En paraules del secretari general de MC, Xavier Lleonart, «té data d'inici, però no de final».",
        `**On és:** el 2 de desembre de 2026 la vaga continuava, sense cap acord amb el Departament de Salut ni data de final a ${link(U.metgesNews, "les notícies de Metges de Catalunya")}. El 26 de novembre, MC va proposar al Govern una mediació especialitzada i, si l'accepta, plantejarà als seus afiliats «la suspensió temporal de la vaga», segons ${link(U.metgesMediation, "la seva notícia d'aquell dia")}.`,
        "**Qui hi està cridat:** el personal facultatiu (metges i altres facultatius, també els residents en formació) dels hospitals, els CAP i la resta de centres de la xarxa sanitària pública SISCAT i de les entitats adscrites al CatSalut o al Departament de Salut.",
        `**Per què:** MC reclama un conveni propi per als metges i que el Departament de Salut negociï amb el sindicat; diu que només hi ha «dues sortides possibles» per a la vaga, una negociació «real i efectiva» amb MC o unes eleccions, segons ${link(U.metgesStrike, "el seu comunicat del 28 d'octubre")}.`,
      ],
      es: [
        "**Convocatoria:** el sindicato Metges de Catalunya (MC), que la registró el 15 de septiembre de 2026. Los sindicatos médicos de toda España habían acordado empezar una huelga indefinida el 28 de octubre, y MC la hace en Cataluña.",
        "**Desde cuándo:** desde las 8.00 h del miércoles 28 de octubre de 2026, sin fecha de final. En palabras del secretario general de MC, Xavier Lleonart, «té data d'inici, però no de final» (tiene fecha de inicio, pero no de final).",
        `**Cómo está:** el 2 de diciembre de 2026 la huelga seguía, sin ningún acuerdo con el Departament de Salut ni fecha de final en ${link(U.metgesNews, "las noticias de Metges de Catalunya")}. El 26 de noviembre, MC propuso al Govern una mediación especializada y, si la acepta, planteará a sus afiliados «la suspensió temporal de la vaga» (la suspensión temporal de la huelga), según ${link(U.metgesMediation, "su noticia de ese día")}.`,
        "**A quién llama:** al personal facultativo (médicos y otros facultativos, también los residentes en formación) de los hospitales, los CAP y el resto de centros de la red sanitaria pública SISCAT y de las entidades adscritas al CatSalut o al Departament de Salut.",
        `**Por qué:** MC reclama un convenio propio para los médicos y que el Departament de Salut negocie con el sindicato; dice que solo hay dos salidas posibles para la huelga, una negociación real y efectiva con MC o unas elecciones, según ${link(U.metgesStrike, "su comunicado del 28 de octubre")}.`,
      ],
      en: [
        "**Called by:** the doctors' union Metges de Catalunya (MC), which registered it on 15 September 2026. Doctors' unions across Spain had agreed to start an indefinite strike on 28 October, and MC is holding it in Catalonia.",
        "**Since when:** 08:00 on Wednesday 28 October 2026, with no end date. In the words of MC's general secretary, Xavier Lleonart, it \"té data d'inici, però no de final\" (has a start date but no end date).",
        `**Where it stands:** on 2 December 2026 the strike was still on, with no agreement with the Health Department and no end date in ${link(U.metgesNews, "Metges de Catalunya's news")}. On 26 November MC proposed a specialist mediation to the Catalan government and, if it accepts, will put "la suspensió temporal de la vaga" (a temporary suspension of the strike) to its members, according to ${link(U.metgesMediation, "its news item that day")}.`,
        "**Who is called out:** doctors and other medical graduates (residents in training included) at hospitals, primary care centres (CAP) and the other centres of Catalonia's public health network SISCAT and the bodies attached to CatSalut or the Health Department.",
        `**Why:** MC wants a collective agreement of doctors' own and for the Health Department to negotiate with the union; it says there are only two ways out of the strike, real and effective negotiation with MC or elections, according to ${link(U.metgesStrike, "its statement of 28 October")}.`,
      ],
    },
    minimumServices: {
      status: "published",
      msShort: {
        ca: "Serveis mínims publicats: urgències, UCI, parts, diàlisi i tractaments oncològics urgents, amb normalitat",
        es: "Servicios mínimos publicados: urgencias, UCI, partos, diálisis y tratamientos oncológicos urgentes, con normalidad",
        en: "Minimum services published: A&E, intensive care, maternity, dialysis and urgent cancer treatment run normally",
      },
      text: {
        ca: `Els fixa ${link(U.ordreMetges, "l'Ordre EMT/209/2026 del Departament d'Empresa i Treball")}, del 22 d'octubre de 2026 (DOGC del 26 d'octubre). **Als hospitals**, funcionen amb normalitat les urgències i les unitats especials (cures intensives, unitats coronàries, hemodiàlisi, neonatologia, parts, radioteràpia i quimioteràpia), i s'ha de fer la cirurgia que no es pot ajornar. **Als CAP i als altres centres fora de l'hospital**, l'atenció urgent dels CUAP, els PAC i els PADES funciona amb normalitat, i la resta de serveis, amb el 25% de la plantilla el primer dia i un terç a partir del segon. Els altres serveis funcionen com un dia festiu, o amb el 50% de la plantilla on un festiu es treballa amb la mateixa plantilla que un dia feiner. Es mantenen el transport sanitari urgent, els serveis d'emergències mèdiques i els serveis farmacèutics dels centres, amb el personal dels torns de guàrdia i de nit, i les donacions del Banc de Sang i Teixits funcionen al 50%.`,
        es: `Los fija ${link(U.ordreMetges, "la Ordre EMT/209/2026 del Departament d'Empresa i Treball")}, del 22 de octubre de 2026 (DOGC del 26 de octubre). **En los hospitales**, funcionan con normalidad las urgencias y las unidades especiales (cuidados intensivos, unidades coronarias, hemodiálisis, neonatología, partos, radioterapia y quimioterapia), y debe hacerse la cirugía que no se puede aplazar. **En los CAP y los demás centros fuera del hospital**, la atención urgente de los CUAP, los PAC y los PADES funciona con normalidad, y el resto de servicios, con el 25% de la plantilla el primer día y un tercio a partir del segundo. Los demás servicios funcionan como un día festivo, o con el 50% de la plantilla donde un festivo se trabaja con la misma plantilla que un día laborable. Se mantienen el transporte sanitario urgente, los servicios de emergencias médicas y los servicios farmacéuticos de los centros, con el personal de los turnos de guardia y de noche, y las donaciones del Banc de Sang i Teixits funcionan al 50%.`,
        en: `They are set by ${link(U.ordreMetges, "Order EMT/209/2026 of the Generalitat's Department of Business and Labour")}, of 22 October 2026 (DOGC, 26 October). **In hospitals**, A&E and the special units (intensive care, coronary units, haemodialysis, neonatal care, maternity, radiotherapy and chemotherapy) run normally, and surgery that cannot be postponed goes ahead. **At primary care and other centres outside hospitals**, urgent care at the CUAP, PAC and PADES runs normally, and other services with 25% of staff on the first day and a third from the second day on. All other services run as on a public holiday, or with 50% of staff where a holiday is normally staffed like a working day. Urgent patient transport, the medical emergency services and the centres' pharmacy services (with their on-call and night staff) are kept, and Blood and Tissue Bank donations run at 50%.`,
      },
    },
    advice: {
      ca: [
        "Si tens una visita o una operació programada, pregunta al teu centre si es manté: fora de les urgències i de les unitats especials, l'ordre només garanteix una part de la plantilla.",
        "Per a una urgència, les urgències dels hospitals, els CUAP i els PAC funcionen amb normalitat.",
      ],
      es: [
        "Si tienes una visita o una operación programada, pregunta a tu centro si se mantiene: fuera de las urgencias y de las unidades especiales, la orden solo garantiza una parte de la plantilla.",
        "Para una urgencia, las urgencias de los hospitales, los CUAP y los PAC funcionan con normalidad.",
      ],
      en: [
        "If you have an appointment or an operation booked, ask your centre whether it goes ahead: outside A&E and the special units, the order only guarantees part of the staff.",
        "For anything urgent, hospital A&E and the CUAP and PAC urgent-care centres run normally.",
      ],
    },
    sources: [
      { name: "Ordre EMT/209/2026, de 22 d'octubre: servei essencial d'assistència sanitària dels centres del SISCAT (DOGC núm. 9780, 26/10/2026)", url: U.ordreMetges, publisher: "DOGC" },
      { name: "MC: «Prou d'excuses, Salut pot negociar si vol i fins ara no ha volgut» (28/10/2026)", url: U.metgesStrike, publisher: "Metges de Catalunya" },
      { name: "Notícies de Metges de Catalunya (consultades el 29/11/2026)", url: U.metgesNews, publisher: "Metges de Catalunya" },
      { name: "Metges de Catalunya proposa al Govern suspendre la vaga indefinida si accepta una mediació (26/11/2026)", url: U.metgesMediation, publisher: "Metges de Catalunya" },
      { name: "Els sindicats mèdics acorden iniciar la vaga indefinida de facultatius el proper 28 d'octubre (10/09/2026)", url: U.metgesCall, publisher: "Metges de Catalunya" },
    ],
  },
  {
    id: "vaga-ouigo-2026-10-30",
    dates: ["2026-10-30", "2026-11-02"],
    scope: "rail",
    affects: ["longDistance"],
    title: {
      ca: "vaga de maquinistes d'Ouigo (SEMAF)",
      es: "huelga de maquinistas de Ouigo (SEMAF)",
      en: "Ouigo train drivers' strike (SEMAF)",
    },
    short: {
      ca: "vaga de maquinistes d'Ouigo tot el dia: comprova el teu tren a la web d'Ouigo",
      es: "huelga de maquinistas de Ouigo todo el día: comprueba tu tren en la web de Ouigo",
      en: "all-day Ouigo train drivers' strike: check your train on Ouigo's website",
    },
    label: {
      ca: "Ouigo el 30 d'octubre i el 2 de novembre",
      es: "Ouigo el 30 de octubre y el 2 de noviembre",
      en: "Ouigo on 30 October and 2 November",
    },
    facts: {
      ca: [
        "**Convocatòria:** el sindicat de maquinistes SEMAF, per a tots els maquinistes d'Ouigo, l'operador d'alta velocitat que uneix Barcelona amb Madrid.",
        "**Dies i hores:** tot el dia el divendres 30 d'octubre i el dilluns 2 de novembre de 2026, de les 00.00 a les 23.59 h, segons la resolució de serveis mínims del Ministeri de Transports.",
        `**Aturades desconvocades:** SEMAF va desconvocar el 5 de novembre de 2026 les aturades parcials d'Ouigo de la mateixa convocatòria (6 i 9 de novembre, 4 i 8 de desembre), quan la direcció de l'empresa va signar l'acord amb les seves reivindicacions, segons ${link(U.semafOuigo, "el comunicat de SEMAF")}.`,
      ],
      es: [
        "**Convocatoria:** el sindicato de maquinistas SEMAF, para todos los maquinistas de Ouigo, el operador de alta velocidad que une Barcelona con Madrid.",
        "**Días y horas:** todo el día el viernes 30 de octubre y el lunes 2 de noviembre de 2026, de 00.00 a 23.59 h, según la resolución de servicios mínimos del Ministerio de Transportes.",
        `**Paros desconvocados:** SEMAF desconvocó el 5 de noviembre de 2026 los paros parciales de Ouigo de la misma convocatoria (6 y 9 de noviembre, 4 y 8 de diciembre), cuando la dirección de la empresa firmó el acuerdo con sus reivindicaciones, según ${link(U.semafOuigo, "el comunicado de SEMAF")}.`,
      ],
      en: [
        "**Called by:** the train drivers' union SEMAF, for all drivers at Ouigo, the high-speed operator that links Barcelona and Madrid.",
        "**Days and hours:** all day on Friday 30 October and Monday 2 November 2026, 00:00 to 23:59, according to the Ministry of Transport's minimum-services resolution.",
        `**Stoppages called off:** SEMAF called off Ouigo's partial stoppages in the same call (6 and 9 November, 4 and 8 December) on 5 November 2026, when the company's management signed the agreement meeting its demands, according to ${link(U.semafOuigo, "SEMAF's notice")}.`,
      ],
    },
    minimumServices: {
      status: "published",
      msShort: {
        ca: "Serveis mínims del Ministeri de Transports: el 72,41% dels trens",
        es: "Servicios mínimos del Ministerio de Transportes: el 72,41% de los trenes",
        en: "Minimum service set by the Ministry of Transport: 72.41% of trains",
      },
      text: {
        ca: `Els fixa el Ministeri de Transports i Mobilitat Sostenible: ${link(U.ouigoResolution, "la seva resolució del 27 d'octubre de 2026")} hi garanteix el **72,41% de les circulacions** previstes, per a tots els dies i les hores de la vaga, i llista a l'annex els trens que han de circular. Per a aquests dos dies, ${link(U.ouigoStrike, "l'avís d'Ouigo")} deia el 27 d'octubre que circularien **55 de les 77** circulacions programades.`,
        es: `Los fija el Ministerio de Transportes y Movilidad Sostenible: ${link(U.ouigoResolution, "su resolución del 27 de octubre de 2026")} garantiza el **72,41% de las circulaciones** previstas, para todos los días y las horas de la huelga, y lista en el anexo los trenes que deben circular. Para estos dos días, ${link(U.ouigoStrike, "el aviso de Ouigo")} decía el 27 de octubre que circularían **55 de las 77** circulaciones programadas.`,
        en: `They are set by Spain's Ministry of Transport: ${link(U.ouigoResolution, "its resolution of 27 October 2026")} guarantees **72.41% of scheduled trains** on every day and at every hour of the strike, and lists in its annex the trains that must run. For these two days, ${link(U.ouigoStrike, "Ouigo's notice")} said on 27 October that **55 of the 77** scheduled trains would run.`,
      },
    },
    advice: {
      ca: [
        `Abans de viatjar, comprova el teu tren a ${link(U.ouigo, "la web d'Ouigo")}: és l'única font que diu quins trens circulen.`,
        "Ouigo deia el 27 d'octubre que havia avisat per correu electrònic els viatgers afectats, que poden canviar el bitllet sense cost o demanar-ne la devolució, segons el temps d'avís i les seves condicions generals.",
      ],
      es: [
        `Antes de viajar, comprueba tu tren en ${link(U.ouigo, "la web de Ouigo")}: es la única fuente que dice qué trenes circulan.`,
        "Ouigo decía el 27 de octubre que había avisado por correo electrónico a los viajeros afectados, que pueden cambiar el billete sin coste o pedir la devolución, según el tiempo de preaviso y sus condiciones generales.",
      ],
      en: [
        `Before you travel, check your train on ${link(U.ouigo, "Ouigo's website")}: it is the only source for which trains run.`,
        "Ouigo said on 27 October that it had emailed affected passengers, who can change their ticket free of charge or ask for a refund, depending on how much notice they were given and on its general conditions.",
      ],
    },
    sources: [
      { name: OUIGO_RESOLUTION_NAME, url: U.ouigoResolution, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
      { name: "Trenes afectados por huelga de maquinistas", url: U.ouigoStrike, publisher: "OUIGO España" },
      { name: "Ouigo firma todas las reivindicaciones tras dos días sin circular ningún tren (05/11/2026)", url: U.semafOuigo, publisher: "SEMAF" },
    ],
  },
  {
    id: "vaga-renfe-2026-11-10",
    // 12 Nov called off by SEMAF on 10 Nov (semaf23): replaced by a strike on 23 Nov, which SEMAF called off in turn on 20 Nov (STRIKES_CALLED_OFF).
    dates: ["2026-11-10"],
    scope: "rail",
    affects: ["rodalies", "longDistance"],
    title: {
      ca: "vaga de maquinistes del Grup Renfe (SEMAF)",
      es: "huelga de maquinistas del Grupo Renfe (SEMAF)",
      en: "Renfe train drivers' strike (SEMAF)",
    },
    short: {
      ca: "vaga de maquinistes de Renfe, que afecta Rodalies: aturada total el 10 (SEMAF va desconvocar les aturades del 12)",
      es: "huelga de maquinistas de Renfe, que afecta a Rodalies: paro total el 10 (SEMAF desconvocó los paros del 12)",
      en: "Renfe train drivers' strike, which affects Rodalies: a full stoppage on the 10th (SEMAF withdrew the 12th's stoppages)",
    },
    label: {
      ca: "Renfe el 10 de novembre",
      es: "Renfe el 10 de noviembre",
      en: "Renfe on 10 November",
    },
    facts: {
      ca: [
        `**Convocatòria:** el sindicat de maquinistes SEMAF, que la va anunciar el 29 d'octubre de 2026, el dia de la vaga anterior, en ${link(U.semaf1012, "el seu comunicat núm. 2026-51")}, i que el 2 de novembre la mantenia en ${link(U.semaf52, "el comunicat núm. 2026-52")}.`,
        `**Dia:** el dimarts 10 de novembre, «paro total» (aturada total), de 0.01 a 23.59 h, segons ${link(U.ordreRenfe1012, "l'ordre de serveis mínims del 5 de novembre")}.`,
        `**El 12, desconvocada:** el 10 de novembre SEMAF va decidir «sustituir el paro previsto para el día 12 de noviembre por una nueva convocatoria de huelga el día 23 de noviembre», segons ${link(U.semaf23, "el seu comunicat")}, i Renfe avisa que el 12 «el servicio ferroviario se prestará conforme a la programación habitual».`,
        `**ALFERRO ja no:** aquest sindicat havia convocat vaga els mateixos dos dies, però el 4 de novembre la va substituir per una sola jornada el 17 de novembre, segons ${link(U.alferro80, "el seu comunicat 80/2026")}.`,
        `**Negociació:** SEMAF es va reunir el 5 de novembre amb el ministre de Transports, Carlos Cuerpo, sense acord, i el Ministeri l'ha tornat a convocar el divendres 6, segons ${link(U.semafCuerpo, "el comunicat de SEMAF")}.`,
        "**Qui hi està cridat:** el personal de conducció del Grup Renfe, segons SEMAF. El metro, els autobusos, el tramvia i FGC no formen part de la convocatòria.",
        "**L'endemà**, el dimecres 11 de novembre, hi ha la vaga general.",
      ],
      es: [
        `**Convocatoria:** el sindicato de maquinistas SEMAF, que la anunció el 29 de octubre de 2026, el día de la huelga anterior, en ${link(U.semaf1012, "su comunicado n.º 2026-51")}, y que el 2 de noviembre la mantenía en ${link(U.semaf52, "el comunicado n.º 2026-52")}.`,
        `**Día:** el martes 10 de noviembre, «paro total», de 0.01 a 23.59 h, según ${link(U.ordreRenfe1012, "la orden de servicios mínimos del 5 de noviembre")}.`,
        `**El 12, desconvocada:** el 10 de noviembre SEMAF decidió «sustituir el paro previsto para el día 12 de noviembre por una nueva convocatoria de huelga el día 23 de noviembre», según ${link(U.semaf23, "su comunicado")}, y Renfe avisa de que el 12 «el servicio ferroviario se prestará conforme a la programación habitual».`,
        `**ALFERRO ya no:** este sindicato había convocado huelga los mismos dos días, pero el 4 de noviembre la sustituyó por una sola jornada el 17 de noviembre, según ${link(U.alferro80, "su comunicado 80/2026")}.`,
        `**Negociación:** SEMAF se reunió el 5 de noviembre con el ministro de Transportes, Carlos Cuerpo, sin acuerdo, y el Ministerio lo ha vuelto a convocar el viernes 6, según ${link(U.semafCuerpo, "el comunicado de SEMAF")}.`,
        "**A quién llama:** al personal de conducción del Grupo Renfe, según SEMAF. El metro, los autobuses, el tranvía y FGC no forman parte de la convocatoria.",
        "**Al día siguiente**, el miércoles 11 de noviembre, está la huelga general.",
      ],
      en: [
        `**Called by:** the train drivers' union SEMAF, which announced it on 29 October 2026, the day of its previous strike, in ${link(U.semaf1012, "its notice no. 2026-51")}, and was still holding to it on 2 November in ${link(U.semaf52, "notice no. 2026-52")}.`,
        `**Day:** Tuesday 10 November, a "paro total" (full stoppage), 00:01 to 23:59, according to ${link(U.ordreRenfe1012, "the minimum-services order of 5 November")}.`,
        `**The 12th, withdrawn:** on 10 November SEMAF decided to "sustituir el paro previsto para el día 12 de noviembre por una nueva convocatoria de huelga el día 23 de noviembre" (replace the 12 November stoppage with a new strike call on 23 November), according to ${link(U.semaf23, "its notice")}, and Renfe says that on the 12th "el servicio ferroviario se prestará conforme a la programación habitual" (trains will run to the usual timetable).`,
        `**Not ALFERRO any more:** this union had called a strike on the same two days, but on 4 November replaced it with a single day on 17 November, according to ${link(U.alferro80, "its notice 80/2026")}.`,
        `**Talks:** SEMAF met the Minister of Transport, Carlos Cuerpo, on 5 November without agreement, and the Ministry has called it back for Friday 6, according to ${link(U.semafCuerpo, "SEMAF's notice")}.`,
        "**Who is called out:** Renfe Group drivers, according to SEMAF. The metro, buses, tram and FGC are not part of it.",
        "**The next day**, Wednesday 11 November, is the general strike.",
      ],
    },
    minimumServices: {
      status: "published",
      msShort: {
        ca: "Rodalies: 66% del servei en hora punta i 33% la resta del dia",
        es: "Rodalies: 66% del servicio en hora punta y 33% el resto del día",
        en: "Rodalies: 66% of service at peak times, 33% the rest of the day",
      },
      text: {
        ca: `A **Rodalies de Catalunya i els regionals**, ${link(U.ordreRenfe1012, "l'ordre del Departament d'Empresa i Treball del 5 de novembre de 2026")} fixa per al 10 (i per al 12, dia que SEMAF va desconvocar) el **66% del servei habitual en hora punta** (de 6.00 a 9.30 h i de 17.00 a 20.30 h) i el **33% la resta del dia**. Rodalies sol publicar l'horari de serveis mínims de cada línia uns dies abans. Per als altres trens de Renfe, el Ministeri de Transports ha fixat el **72% a l'alta velocitat i la llarga distància** i una mitjana del **65% a Mitja Distància**, segons ${link(U.renfeSemaf1012, "el comunicat de Renfe")}.`,
        es: `En **Rodalies de Catalunya y los regionales**, ${link(U.ordreRenfe1012, "la orden del Departament d'Empresa i Treball del 5 de noviembre de 2026")} fija para el 10 (y para el 12, que SEMAF desconvocó) el **66% del servicio habitual en hora punta** (de 6.00 a 9.30 h y de 17.00 a 20.30 h) y el **33% el resto del día**. Rodalies suele publicar el horario de servicios mínimos de cada línea unos días antes. Para los demás trenes de Renfe, el Ministerio de Transportes ha fijado el **72% en alta velocidad y larga distancia** y una media del **65% en Media Distancia**, según ${link(U.renfeSemaf1012, "el comunicado de Renfe")}.`,
        en: `On **Rodalies de Catalunya and regional trains**, ${link(U.ordreRenfe1012, "the Department of Business and Labour's order of 5 November 2026")} sets for the 10th (and for the 12th, which SEMAF withdrew) **66% of the usual service at peak times** (06:00 to 09:30 and 17:00 to 20:30) and **33% for the rest of the day**. Rodalies usually publishes each line's minimum-service timetable a few days before. For Renfe's other trains, the Ministry of Transport has set **72% on high-speed and long-distance** and **65% on average on Media Distancia**, according to ${link(U.renfeSemaf1012, "Renfe's notice")}.`,
      },
    },
    advice: {
      ca: [
        `Si has d'agafar Rodalies o un tren de Renfe aquell dia, mira l'horari de serveis mínims de la teva línia quan es publiqui i, el mateix dia, ${link(U.rodaliesStatus, "l'estat del servei")}.`,
      ],
      es: [
        `Si tienes que coger Rodalies o un tren de Renfe ese día, mira el horario de servicios mínimos de tu línea cuando se publique y, el mismo día, ${link(U.rodaliesStatus, "el estado del servicio")}.`,
      ],
      en: [
        `If you need Rodalies or a Renfe train that day, check your line's minimum-service timetable once it is out and, on the day, ${link(U.rodaliesStatus, "the live service status")}.`,
      ],
    },
    sources: [
      { name: "SEMAF continúa convocando huelgas los días 10 y 12 de noviembre en el Grupo Renfe (nº 2026-51, 29/10/2026)", url: U.semaf1012, publisher: "SEMAF" },
      { name: "Por el cumplimiento inmediato de los compromisos en seguridad ferroviaria (nº 2026-52, 02/11/2026)", url: U.semaf52, publisher: "SEMAF" },
      { name: "Encuentro con el ministro Carlos Cuerpo: Ni una tragedia más (05/11/2026)", url: U.semafCuerpo, publisher: "SEMAF" },
      { name: "Ordre EMT/ /2026, de 5 de novembre, per la qual es garanteix el servei essencial de transport de viatgers per ferrocarril a Catalunya (serveis de rodalies i regionals) que presta l'empresa Grupo Renfe (e-Tauler, 5/11/2026; al DOGC quan es publiqui)", url: U.treballMs, publisher: "Departament d'Empresa i Treball" },
      { name: "Resoluciones de servicios mínimos ferroviarios", url: U.ministryRail, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
      { name: "Comunicado 80/2026: modificación de las fechas de huelga de noviembre de 2026 (04/11/2026)", url: U.alferro80, publisher: "ALFERRO" },
      { name: "Establecidos los servicios mínimos para la huelga convocada por SEMAF (06/11/2026)", url: U.renfeSemaf1012, publisher: "Renfe" },
      { name: "Primer Real Decreto-ley aprobado: SEMAF mueve el paro del 12 al 23 de noviembre (10/11/2026)", url: U.semaf23, publisher: "SEMAF" },
    ],
    guide: "strikeRenfe",
  },
  {
    id: "vaga-general-2026-11-11",
    dates: ["2026-11-11"],
    scope: "general",
    affects: ["rodalies", "longDistance", "metroBus", "fgcTram", "health", "schools"],
    title: {
      ca: "vaga general de 24 hores",
      es: "huelga general de 24 horas",
      en: "24-hour general strike",
    },
    short: {
      ca: "vaga general de 24 hores convocada per CCOO i UGT, entre altres organitzacions",
      es: "huelga general de 24 horas convocada por CCOO y UGT, entre otras organizaciones",
      en: "24-hour general strike called by CCOO and UGT, among other organisations",
    },
    label: { ca: "vaga general l'11 de novembre", es: "huelga general el 11 de noviembre", en: "general strike on 11 November" },
    facts: {
      ca: [
        "**Convocatòria:** CCOO i UGT, que la van presentar el 19 d'octubre de 2026 amb CGT, CNT, la Confederación Intersindical, CO.BAS, el Sindicato de Inquilinas i la Unión de Actores y Actrices. A Catalunya la convoquen CCOO de Catalunya, la UGT de Catalunya i CGT Catalunya, i el sindicat docent USTEC·STEs l'ha ratificada per a l'educació.",
        "**Registre:** CCOO va informar el 19 d'octubre de 2026 que la vaga ja estava registrada, i la UGT de Catalunya també n'ha anunciat el registre.",
        "**Horari:** 24 hores des de les 0 h de l'11 de novembre, segons CCOO de Catalunya. On es treballa per torns, comença amb el primer torn encara que comenci abans de mitjanit i acaba amb l'últim, encara que acabi després.",
        "**Qui hi està cridat:** totes les persones treballadores, del sector públic i del privat, en totes les activitats.",
        "**Reivindicacions:** habitatge assequible, salaris, preus i serveis públics, segons els sindicats convocants.",
        "**Manifestacions:** a les principals capitals de província, segons CCOO de Catalunya, que n'anunciarà l'hora i el lloc als seus canals.",
      ],
      es: [
        "**Convocatoria:** CCOO y UGT, que la presentaron el 19 de octubre de 2026 con CGT, CNT, la Confederación Intersindical, CO.BAS, el Sindicato de Inquilinas y la Unión de Actores y Actrices. En Cataluña la convocan CCOO de Catalunya, la UGT de Catalunya y CGT Catalunya, y el sindicato docente USTEC·STEs la ha ratificado para la educación.",
        "**Registro:** CCOO informó el 19 de octubre de 2026 de que la huelga ya estaba registrada, y la UGT de Catalunya también ha anunciado su registro.",
        "**Horario:** 24 horas desde las 0 h del 11 de noviembre, según CCOO de Catalunya. Donde se trabaja por turnos, empieza con el primer turno aunque comience antes de medianoche y acaba con el último, aunque termine después.",
        "**A quién llama:** a todas las personas trabajadoras, del sector público y del privado, en todas las actividades.",
        "**Reivindicaciones:** vivienda asequible, salarios, precios y servicios públicos, según los sindicatos convocantes.",
        "**Manifestaciones:** en las principales capitales de provincia, según CCOO de Catalunya, que anunciará la hora y el lugar en sus canales.",
      ],
      en: [
        "**Called by:** CCOO and UGT, who presented it on 19 October 2026 with CGT, CNT, Confederación Intersindical, CO.BAS, the Sindicato de Inquilinas tenants' union and the actors' union Unión de Actores y Actrices. In Catalonia it is called by CCOO de Catalunya, UGT de Catalunya and CGT Catalunya, and the teachers' union USTEC·STEs has ratified it for education.",
        "**Registration:** CCOO said on 19 October 2026 that the strike had been registered, and UGT de Catalunya has announced its registration too.",
        "**Hours:** 24 hours from 00:00 on 11 November, according to CCOO de Catalunya. Where people work shifts, it starts with the first shift even if that begins before midnight, and ends with the last one even if that ends after.",
        "**Who is called out:** all workers, public and private, in every activity.",
        "**Demands:** affordable housing, wages, prices and public services, according to the unions.",
        "**Demonstrations:** in the main provincial capitals, according to CCOO de Catalunya, which will announce times and places on its channels.",
      ],
    },
    minimumServices: {
      status: "published",
      msShort: {
        ca: "Serveis mínims publicats: transport públic al 25% de 6.30 a 9.30 h i de 16.30 a 21 h",
        es: "Servicios mínimos publicados: transporte público al 25% de 6.30 a 9.30 h y de 16.30 a 21 h",
        en: "Minimum services published: public transport at 25% from 06:30 to 09:30 and 16:30 to 21:00",
      },
      text: {
        ca: `${link(U.ordre11n, "L'ordre del Departament d'Empresa i Treball del 5 de novembre de 2026")} fixa per a Catalunya: **Rodalies i regionals, metro, autobusos de TMB, FGC, tramvia i la resta de transport urbà i interurbà**, el **25% del servei habitual de 6.30 a 9.30 h i de 16.30 a 21 h** (fora d'aquestes franges l'ordre no hi garanteix servei); l'autobús entre Barcelona i l'aeroport, el 50%; el transport de persones amb discapacitat i el transport escolar sense alternativa, el servei habitual. **Escoles:** una persona de l'equip directiu per centre i, a infantil i primària, un docent per cada 6 grups (a les llars d'infants, el 33% de la plantilla). **Sanitat:** urgències i unitats especials amb normalitat, atenció primària amb el 25% de la plantilla i farmàcies de guàrdia obertes. Els trens d'alta velocitat i de llarga distància i els vols depenen del Govern espanyol, que també ha fixat els seus serveis mínims: el 73% a l'alta velocitat i la llarga distància de Renfe, i un percentatge de vols per a cada aeroport i tipus de ruta: al Prat, entre el 34% i el 79% (consultat el 10 de novembre de 2026).`,
        es: `${link(U.ordre11n, "La orden del Departament d'Empresa i Treball del 5 de noviembre de 2026")} fija para Cataluña: **Rodalies y regionales, metro, autobuses de TMB, FGC, tranvía y el resto del transporte urbano e interurbano**, el **25% del servicio habitual de 6.30 a 9.30 h y de 16.30 a 21 h** (fuera de esas franjas la orden no garantiza servicio); el autobús entre Barcelona y el aeropuerto, el 50%; el transporte de personas con discapacidad y el transporte escolar sin alternativa, el servicio habitual. **Escuelas:** una persona del equipo directivo por centro y, en infantil y primaria, un docente por cada 6 grupos (en las guarderías, el 33% de la plantilla). **Sanidad:** urgencias y unidades especiales con normalidad, atención primaria con el 25% de la plantilla y farmacias de guardia abiertas. Los trenes de alta velocidad y de larga distancia y los vuelos dependen del Gobierno de España, que también ha fijado sus servicios mínimos: el 73% en la alta velocidad y la larga distancia de Renfe, y un porcentaje de vuelos para cada aeropuerto y tipo de ruta: en El Prat, entre el 34% y el 79% (consultado el 10 de noviembre de 2026).`,
        en: `${link(U.ordre11n, "The Department of Business and Labour's order of 5 November 2026")} sets for Catalonia: **Rodalies and regional trains, metro, TMB buses, FGC, tram and all other urban and interurban transport** run **25% of the usual service from 06:30 to 09:30 and from 16:30 to 21:00** (outside those slots the order guarantees no service); the bus between Barcelona and the airport, 50%; transport for people with disabilities and school transport with no alternative, the usual service. **Schools:** one member of the management team per school and, in infant and primary, one teacher for every 6 classes (nurseries, 33% of staff). **Healthcare:** A&E and special units as normal, primary care with 25% of staff, and duty pharmacies open. High-speed and long-distance trains and flights answer to the Spanish government, which has set its minimum services too: 73% on Renfe's high-speed and long-distance trains, and a percentage of flights for each airport and kind of route: at Barcelona-El Prat, between 34% and 79% (checked on 10 November 2026).`,
      },
    },
    advice: {
      ca: [
        "Si t'has de moure l'11, fes-ho entre les 6.30 i les 9.30 h o entre les 16.30 i les 21 h, les franges amb serveis mínims (el 25% del servei): fora d'aquestes hores pot no haver-hi trens ni autobusos. Els horaris de cada operador, als webs de la taula de més avall.",
        "Famílies: USTEC·STEs crida tot el personal educatiu a la vaga. L'escola us dirà què pot garantir aquell dia.",
      ],
      es: [
        "Si tienes que moverte el 11, hazlo entre las 6.30 y las 9.30 h o entre las 16.30 y las 21 h, las franjas con servicios mínimos (el 25% del servicio): fuera de esas horas puede no haber trenes ni autobuses. Los horarios de cada operador, en las webs de la tabla de más abajo.",
        "Familias: USTEC·STEs llama a todo el personal educativo a la huelga. La escuela os dirá qué puede garantizar ese día.",
      ],
      en: [
        "If you need to travel on the 11th, do it between 06:30 and 09:30 or between 16:30 and 21:00, the slots with minimum services (25% of service): outside those hours there may be no trains or buses. Each operator's timetables are on the websites in the table below.",
        "Parents: USTEC·STEs is calling all education staff out. Your school will tell you what it can provide that day.",
      ],
    },
    sources: [
      { name: "Ordre EMT/ /2026, de 5 de novembre, per la qual es garanteixen els serveis essencials que s'han de prestar a Catalunya durant les convocatòries de vaga general previstes per al dia 11 de novembre de 2026 (e-Tauler, 5/11/2026; al DOGC quan es publiqui)", url: U.treballMs, publisher: "Departament d'Empresa i Treball" },
      { name: "Registro de la huelga general del 11N", url: U.ccooRegistered, publisher: "CCOO" },
      { name: "Convocamos huelga general para el 11 de noviembre", url: U.ccooCall, publisher: "CCOO" },
      { name: "Huelga general de 24 horas este 11 de noviembre", url: U.ugt, publisher: "UGT" },
      { name: "11N. Vaga general: preguntes freqüents", url: U.ccooCatalunya, publisher: "CCOO de Catalunya" },
      { name: "11N. Vaga general. Salaris, habitatge i preus", url: U.ugtCatalunya, publisher: "UGT de Catalunya" },
      { name: "L'11-N: vaga general per uns salaris dignes, un habitatge assequible i una vida millor", url: U.ugtCatalunyaCall, publisher: "UGT de Catalunya" },
      { name: "11N: CGT convoca Vaga General per l'habitatge i els salaris dignes", url: U.cgtCatalunya, publisher: "CGT Catalunya" },
      { name: "Ratifiquem la vaga general de l'11 de novembre", url: U.ustec, publisher: "USTEC·STEs" },
    ],
  },
  {
    id: "vaga-metges-smu-2026-11-16",
    // 26 Nov 2026: the 28th is listed too, until 08:00 (SMU notice: "hasta las 08:00 horas del sábado 28 de noviembre de 2026", re-read 26 Nov); `dayNotes` says so.
    dates: ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28"],
    scope: "health",
    affects: ["health"],
    title: {
      ca: "vaga de metges del Sindicato Médicos Unidos (ICS i SISCAT)",
      es: "huelga de médicos del Sindicato Médicos Unidos (ICS y SISCAT)",
      en: "Sindicato Médicos Unidos doctors' strike (ICS and SISCAT)",
    },
    short: {
      ca: "vaga de metges del Sindicato Médicos Unidos a l'ICS i al SISCAT, del 16 al 28 de novembre a les 8.00 h: urgències i unitats especials funcionen",
      es: "huelga de médicos del Sindicato Médicos Unidos en el ICS y el SISCAT, del 16 al 28 de noviembre a las 8.00 h: urgencias y unidades especiales funcionan",
      en: "Sindicato Médicos Unidos doctors' strike at the ICS and SISCAT, 16 November to 08:00 on 28 November: A&E and special units keep running",
    },
    label: { ca: "metges (SMU) del 16 al 27 de novembre", es: "médicos (SMU) del 16 al 27 de noviembre", en: "doctors (SMU), 16 to 27 November" },
    dayNotes: {
      "2026-11-28": {
        ca: "vaga de metges del Sindicato Médicos Unidos (ICS i SISCAT), aquest dia fins a les 8.00 h",
        es: "huelga de médicos del Sindicato Médicos Unidos (ICS y SISCAT), ese día hasta las 8.00 h",
        en: "Sindicato Médicos Unidos doctors' strike (ICS and SISCAT), that day until 08:00",
      },
    },
    facts: {
      ca: [
        `**Convocatòria:** el Sindicato Médicos Unidos (SMU), d'àmbit estatal, en ${link(U.smuNotice, "el seu preavís")}; a Catalunya la va registrar el 5 de novembre de 2026, segons l'ordre de serveis mínims. És una convocatòria diferent de la vaga indefinida de Metges de Catalunya, que també continua.`,
        "**Quan:** des de les 8.00 h del dilluns 16 fins a les 8.00 h del dissabte 28 de novembre, cada dia. El sindicat la planteja com la primera fase d'una vaga indefinida.",
        // 29 Nov 2026: SMU notice PDF re-read: «La fecha de inicio y la duración de cada fase posterior se comunicarán a la autoridad laboral y a los empleadores afectados con una antelación mínima de diez días naturales»; the documentation page lists only the notices of 4 Nov.
        `**Després del 28:** segons el preavís, l'inici i la durada de cada fase següent s'han de comunicar amb almenys deu dies naturals d'antelació. El 29 de novembre de 2026 el sindicat no n'havia anunciat cap a ${link(U.smuDocs, "la documentació de la convocatòria")}.`,
        "**Qui hi està cridat:** el personal mèdic, també els residents en formació, dels centres de l'Institut Català de la Salut (hospitals i CAP) i de la resta d'entitats públiques proveïdores del Servei Català de la Salut.",
        `**Manifestació:** el dijous 19 de novembre a les 18.00 h a Barcelona, de la plaça de les Drassanes a la plaça d'Espanya, segons ${link(U.smuMarches, "la llista de manifestacions del sindicat")}.`,
      ],
      es: [
        `**Convocatoria:** el Sindicato Médicos Unidos (SMU), de ámbito estatal, en ${link(U.smuNotice, "su preaviso")}; en Cataluña la registró el 5 de noviembre de 2026, según la orden de servicios mínimos. Es una convocatoria distinta de la huelga indefinida de Metges de Catalunya, que también sigue.`,
        "**Cuándo:** desde las 8.00 h del lunes 16 hasta las 8.00 h del sábado 28 de noviembre, todos los días. El sindicato la plantea como la primera fase de una huelga indefinida.",
        `**Después del 28:** según el preaviso, el inicio y la duración de cada fase siguiente deben comunicarse con al menos diez días naturales de antelación. El 29 de noviembre de 2026 el sindicato no había anunciado ninguna en ${link(U.smuDocs, "la documentación de la convocatoria")}.`,
        "**A quién llama:** al personal médico, también los residentes en formación, de los centros del Institut Català de la Salut (hospitales y CAP) y del resto de entidades públicas proveedoras del Servei Català de la Salut.",
        `**Manifestación:** el jueves 19 de noviembre a las 18.00 h en Barcelona, de la plaza de las Drassanes a la plaza de España, según ${link(U.smuMarches, "la lista de manifestaciones del sindicato")}.`,
      ],
      en: [
        `**Called by:** Sindicato Médicos Unidos (SMU), a nationwide doctors' union, in ${link(U.smuNotice, "its strike notice")}; in Catalonia it registered the call on 5 November 2026, according to the minimum-services order. It is a different call from Metges de Catalunya's indefinite strike, which also continues.`,
        "**When:** from 08:00 on Monday 16 to 08:00 on Saturday 28 November, every day. The union describes it as the first phase of an open-ended strike.",
        `**After the 28th:** under the notice, the start and length of each later phase must be announced at least ten calendar days ahead. On 29 November 2026 the union had announced none in ${link(U.smuDocs, "its strike documents")}.`,
        "**Who is called out:** doctors, residents in training included, at the Catalan Health Institute (ICS: hospitals and primary care centres) and the other public providers of the Catalan Health Service.",
        `**March:** on Thursday 19 November at 18:00 in Barcelona, from Plaça de les Drassanes to Plaça d'Espanya, according to ${link(U.smuMarches, "the union's list of marches")}.`,
      ],
    },
    minimumServices: {
      status: "published",
      msShort: {
        ca: "Serveis mínims publicats: urgències i unitats especials amb normalitat, 25% de la plantilla a la primària",
        es: "Servicios mínimos publicados: urgencias y unidades especiales con normalidad, 25% de la plantilla en primaria",
        en: "Minimum services published: A&E and special units run normally, 25% of staff in primary care",
      },
      text: {
        ca: `Els fixa l'ordre del Departament d'Empresa i Treball del 13 de novembre de 2026, a ${link(U.treballMs, "la llista de vagues amb serveis mínims")}. Funcionen amb normalitat les urgències, les unitats especials (cures intensives, unitats coronàries, hemodiàlisi, neonatologia, parts, radioteràpia i quimioteràpia) i l'atenció urgent dels CUAP, els PAC i els PADES, i s'ha de fer la cirurgia urgent que no es pot ajornar. La resta de l'atenció primària, amb el 25% de la plantilla; els altres serveis, com un dia festiu (o amb el 50% on un festiu es treballa amb la plantilla d'un dia feiner); les donacions del Banc de Sang i Teixits, al 50%. Es mantenen el transport sanitari urgent, les emergències mèdiques i els serveis farmacèutics de guàrdia.`,
        es: `Los fija la orden del Departament d'Empresa i Treball del 13 de noviembre de 2026, en ${link(U.treballMs, "la lista de huelgas con servicios mínimos")}. Funcionan con normalidad las urgencias, las unidades especiales (cuidados intensivos, unidades coronarias, hemodiálisis, neonatología, partos, radioterapia y quimioterapia) y la atención urgente de los CUAP, los PAC y los PADES, y debe hacerse la cirugía urgente que no se puede aplazar. El resto de la atención primaria, con el 25% de la plantilla; los demás servicios, como un día festivo (o con el 50% donde un festivo se trabaja con la plantilla de un día laborable); las donaciones del Banc de Sang i Teixits, al 50%. Se mantienen el transporte sanitario urgente, las emergencias médicas y los servicios farmacéuticos de guardia.`,
        en: `They are set by the Department of Business and Labour's order of 13 November 2026, on ${link(U.treballMs, "the list of strikes with minimum services")}. A&E, the special units (intensive care, coronary units, haemodialysis, neonatal care, maternity, radiotherapy and chemotherapy) and urgent care at the CUAP, PAC and PADES run normally, and urgent surgery that cannot wait goes ahead. The rest of primary care runs with 25% of staff; other services as on a public holiday (or with 50% where a holiday is staffed like a working day); Blood and Tissue Bank donations at 50%. Urgent patient transport, medical emergencies and on-call pharmacy services are kept.`,
      },
    },
    advice: {
      ca: [
        "Si tens una visita o una prova programada entre el 16 i el 27 de novembre, pregunta al teu CAP o hospital si es manté: dues vagues de metges coincideixen aquests dies.",
        "Per a una urgència, les urgències dels hospitals, els CUAP i els PAC funcionen amb normalitat.",
      ],
      es: [
        "Si tienes una visita o una prueba programada entre el 16 y el 27 de noviembre, pregunta a tu CAP u hospital si se mantiene: dos huelgas de médicos coinciden estos días.",
        "Para una urgencia, las urgencias de los hospitales, los CUAP y los PAC funcionan con normalidad.",
      ],
      en: [
        "If you have an appointment or a test booked between 16 and 27 November, ask your CAP or hospital whether it goes ahead: two doctors' strikes overlap these days.",
        "For anything urgent, hospital A&E and the CUAP and PAC urgent-care centres run normally.",
      ],
    },
    sources: [
      { name: "Informació de vagues amb serveis mínims: ordre del 13 de novembre de 2026, assistència sanitària de l'ICS i del SISCAT (vaga del Sindicato Médicos Unidos)", url: U.treballMs, publisher: "Departament d'Empresa i Treball" },
      { name: "Comunicación de huelga de ámbito estatal del personal médico del Sistema Nacional de Salud (4 de noviembre de 2026)", url: U.smuNotice, publisher: "Sindicato Médicos Unidos (SMU)" },
      { name: "Manifestaciones del 19 de noviembre de 2026", url: U.smuMarches, publisher: "Sindicato Médicos Unidos (SMU)" },
      { name: "Documentación de la convocatoria: preavisos y órdenes de servicios mínimos (consultada el 29/11/2026)", url: U.smuDocs, publisher: "Sindicato Médicos Unidos (SMU)" },
    ],
  },
  {
    id: "vaga-ferroviaria-2026-11-17",
    // 18 Nov 2026: SCF called off the 19th on the 17th (SCFCOM 38): removed from the dates, said in the facts.
    dates: ["2026-11-17"],
    scope: "rail",
    affects: ["rodalies", "longDistance"],
    title: {
      ca: "vaga ferroviària: Grup Renfe, Adif i maquinistes",
      es: "huelga ferroviaria: Grupo Renfe, Adif y maquinistas",
      en: "rail strike: Renfe Group, Adif and train drivers",
    },
    short: {
      ca: "vaga ferroviària el 17 (tot el personal del Grup Renfe, Adif i els maquinistes d'altres operadores); la del 19 a Adif, desconvocada",
      es: "huelga ferroviaria el 17 (toda la plantilla del Grupo Renfe, Adif y los maquinistas de otras operadoras); la del 19 en Adif, desconvocada",
      en: "rail strike on the 17th (all Renfe Group staff, Adif and drivers at other operators); the 19th at Adif was called off",
    },
    label: {
      ca: "Trens el 17 de novembre",
      es: "Trenes el 17 de noviembre",
      en: "Trains on 17 November",
    },
    facts: {
      ca: [
        `**Convocatòria:** al Grup Renfe, que opera Rodalies, sis sindicats hi han registrat vaga per al dimarts 17 de novembre, de 0.00 a 23.59 h, per a tot el personal: FeSMC-UGT, CCOO, Sindicato Ferroviario (SF-Intersindical), SEMAF, ALFERRO i SFF-CGT, segons ${link(U.ordreRenfe17, "l'ordre de serveis mínims de la Generalitat del 12 de novembre")}.`,
        `**A Adif i a les altres operadores:** el dia 17, el Comitè General d'Empresa d'Adif, i SEMAF, que també crida els maquinistes d'Iryo, Ouigo, Transfesa, Continental Rail, Tracción Rail, Captrain i Medway, segons ${link(U.semafCuerpo, "el seu comunicat del 5 de novembre")}; ALFERRO hi va traslladar les vagues que tenia el 10 i el 12, segons ${link(U.alferro80, "el seu comunicat 80/2026")}. El 17 i el 19, el sindicat SCF a Adif, amb aturades de 24 hores del personal de circulació, segons ${link(U.scfAdif, "el comunicat de l'SCF")}.`,
        "**Dies:** dimarts 17 de novembre (Grup Renfe i Adif, de 0.00 a 23.59 h). La jornada del dijous 19 a Adif es va desconvocar.",
        `**El 19, desconvocada:** el 17 de novembre al vespre, l'SCF va anunciar que Adif havia acceptat les seves reivindicacions: «SCF ha acordado la desconvocatoria para el día 19» (${link(U.scf38, "comunicat 38")}).`,
        `**Es manté:** SEMAF, el 14 de novembre: «Se mantienen los paros convocados para el día 17» (${link(U.semaf33, "comunicat 2026-33")}); el 12 de novembre CCOO escrivia que «la huelga del 17 de noviembre sigue siendo necesaria» (${link(U.ccooRail17Still, "el seu comunicat")}) i l'SCF hi recordava que «los próximos días 17 y 19 de noviembre, SCF tiene convocados periodos de huelga» (${link(U.scf35, "comunicat 35")}).`,
        "**Serveis mínims:** fixats per al 17 a Rodalies i els regionals (Generalitat) i a la resta del Grup Renfe, Iryo i Ouigo (Ministeri de Transports); més avall. Per a Adif, el Ministeri no en va publicar cap resolució.",
      ],
      es: [
        `**Convocatoria:** en el Grupo Renfe, que opera Rodalies, seis sindicatos han registrado huelga para el martes 17 de noviembre, de 0.00 a 23.59 h, para toda la plantilla: FeSMC-UGT, CCOO, Sindicato Ferroviario (SF-Intersindical), SEMAF, ALFERRO y SFF-CGT, según ${link(U.ordreRenfe17, "la orden de servicios mínimos de la Generalitat del 12 de noviembre")}.`,
        `**En Adif y las demás operadoras:** el día 17, el Comité General de Empresa de Adif, y SEMAF, que llama también a los maquinistas de Iryo, Ouigo, Transfesa, Continental Rail, Tracción Rail, Captrain y Medway, según ${link(U.semafCuerpo, "su comunicado del 5 de noviembre")}; ALFERRO trasladó ahí las huelgas que tenía el 10 y el 12, según ${link(U.alferro80, "su comunicado 80/2026")}. El 17 y el 19, el sindicato SCF en Adif, con paros de 24 horas del personal de circulación, según ${link(U.scfAdif, "el comunicado del SCF")}.`,
        "**Días:** martes 17 de noviembre (Grupo Renfe y Adif, de 0.00 a 23.59 h). La jornada del jueves 19 en Adif se desconvocó.",
        `**El 19, desconvocada:** la noche del 17 de noviembre, el SCF anunció que Adif había aceptado sus reivindicaciones: «SCF ha acordado la desconvocatoria para el día 19» (${link(U.scf38, "comunicado 38")}).`,
        `**Se mantiene:** SEMAF, el 14 de noviembre: «Se mantienen los paros convocados para el día 17» (${link(U.semaf33, "comunicado 2026-33")}); el 12 de noviembre CCOO escribía que «la huelga del 17 de noviembre sigue siendo necesaria» (${link(U.ccooRail17Still, "su comunicado")}) y el SCF recordaba que «los próximos días 17 y 19 de noviembre, SCF tiene convocados periodos de huelga» (${link(U.scf35, "comunicado 35")}).`,
        "**Servicios mínimos:** fijados para el 17 en Rodalies y los regionales (Generalitat) y en el resto del Grupo Renfe, Iryo y Ouigo (Ministerio de Transportes); más abajo. Para Adif, el Ministerio no publicó ninguna resolución.",
      ],
      en: [
        `**Called by:** at the Renfe Group, which runs Rodalies, six unions have registered a strike for Tuesday 17 November, 00:00 to 23:59, for all staff: FeSMC-UGT, CCOO, Sindicato Ferroviario (SF-Intersindical), SEMAF, ALFERRO and SFF-CGT, according to ${link(U.ordreRenfe17, "the Generalitat's minimum-services order of 12 November")}.`,
        `**At Adif and the other operators:** on the 17th, Adif's company works council, and SEMAF, which also calls out drivers at Iryo, Ouigo, Transfesa, Continental Rail, Tracción Rail, Captrain and Medway, according to ${link(U.semafCuerpo, "its notice of 5 November")}; ALFERRO moved its 10 and 12 November strikes to this day, according to ${link(U.alferro80, "its notice 80/2026")}. On the 17th and the 19th, the SCF union at Adif, with 24-hour stoppages by traffic-control staff, according to ${link(U.scfAdif, "SCF's notice")}.`,
        "**Days:** Tuesday 17 November (Renfe Group and Adif, 00:00 to 23:59). The Adif strike on Thursday 19 was called off.",
        `**The 19th, called off:** on the evening of 17 November SCF announced that Adif had accepted its demands: "SCF ha acordado la desconvocatoria para el día 19" (SCF has agreed to call off the 19th; ${link(U.scf38, "notice 38")}).`,
        `**Still on:** SEMAF on 14 November: "Se mantienen los paros convocados para el día 17" (the stoppages called for the 17th stand; ${link(U.semaf33, "notice 2026-33")}); on 12 November CCOO wrote that "la huelga del 17 de noviembre sigue siendo necesaria" (the 17 November strike is still necessary; ${link(U.ccooRail17Still, "its notice")}) and SCF repeated that "los próximos días 17 y 19 de noviembre, SCF tiene convocados periodos de huelga" (SCF has strikes called on 17 and 19 November; ${link(U.scf35, "notice 35")}).`,
        "**Minimum services:** set for the 17th on Rodalies and regional trains (Generalitat) and on the rest of the Renfe Group, Iryo and Ouigo (Ministry of Transport); see below. For Adif, the Ministry published no resolution.",
      ],
    },
    minimumServices: {
      status: "published",
      // 17 Nov 2026: the day is in the line, so the 17th's figures are never read as the 19th's (hub key facts, the daily page, the Renfe
      // guide's lead and description, which must stay within 155 characters with it: hence the short form; `dayNotes` says the rest).
      msShort: {
        ca: "Rodalies el 17: 66% en hora punta i 33% la resta; el 19, desconvocada",
        es: "Rodalies el 17: 66% en hora punta y 33% el resto; el 19, desconvocada",
        en: "Rodalies on the 17th: 66% at peak, 33% otherwise; the 19th, called off",
      },
      text: {
        ca: `A **Rodalies de Catalunya i els regionals**, ${link(U.ordreRenfe17, "l'ordre del Departament d'Empresa i Treball del 12 de novembre de 2026")} fixa per al 17 el **66% del servei habitual en hora punta** (de 6.00 a 9.30 h i de 17.00 a 20.30 h) i el **33% la resta del dia**. ${link(U.rodalies17, "L'avís de Rodalies")}, actualitzat el 14 de novembre, enllaça l'horari de serveis mínims de cada línia. Per als altres trens de Renfe, ${link(U.ministryRenfe17, "la resolució del Ministeri de Transports del 12 de novembre")} fixa el **72% a l'alta velocitat i la llarga distància** (177 de 246 trens) i una **mitjana del 65% a Mitja Distància** (444 de 682), segons també ${link(U.renfe17, "l'avís de Renfe del 14 de novembre")}; a Iryo, el 70% (${link(U.iryo17, "28 de 40 trens")}), i a Ouigo, el 65,38% (${link(U.ouigo17, "17 de 26")}). Per a Adif, el 18 de novembre encara no hi havia cap resolució a ${link(U.ministryRail, "la llista del Ministeri")}; l'SCF deia que la circulació en garantia la seguretat durant les aturades (${link(U.scf37, "comunicat 37, 16 de novembre")}). El 19 no va haver-hi vaga: l'SCF la va desconvocar (${link(U.scf38, "comunicat 38")}).`,
        es: `En **Rodalies de Catalunya y los regionales**, ${link(U.ordreRenfe17, "la orden del Departament d'Empresa i Treball del 12 de noviembre de 2026")} fija para el 17 el **66% del servicio habitual en hora punta** (de 6.00 a 9.30 h y de 17.00 a 20.30 h) y el **33% el resto del día**. ${link(U.rodalies17, "El aviso de Rodalies")}, actualizado el 14 de noviembre, enlaza el horario de servicios mínimos de cada línea. Para los demás trenes de Renfe, ${link(U.ministryRenfe17, "la resolución del Ministerio de Transportes del 12 de noviembre")} fija el **72% en alta velocidad y larga distancia** (177 de 246 trenes) y una **media del 65% en Media Distancia** (444 de 682), según también ${link(U.renfe17, "el aviso de Renfe del 14 de noviembre")}; en Iryo, el 70% (${link(U.iryo17, "28 de 40 trenes")}), y en Ouigo, el 65,38% (${link(U.ouigo17, "17 de 26")}). Para Adif, el 18 de noviembre aún no había ninguna resolución en ${link(U.ministryRail, "la lista del Ministerio")}; el SCF decía que la circulación garantizaba su seguridad durante los paros (${link(U.scf37, "comunicado 37, 16 de noviembre")}). El 19 no hubo huelga: el SCF la desconvocó (${link(U.scf38, "comunicado 38")}).`,
        en: `On **Rodalies de Catalunya and regional trains**, ${link(U.ordreRenfe17, "the Department of Business and Labour's order of 12 November 2026")} sets for the 17th **66% of the usual service at peak times** (06:00 to 09:30 and 17:00 to 20:30) and **33% for the rest of the day**. ${link(U.rodalies17, "Rodalies' notice")}, updated on 14 November, links a minimum-service timetable for every line. For Renfe's other trains, ${link(U.ministryRenfe17, "the Ministry of Transport's resolution of 12 November")} sets **72% on high-speed and long-distance** (177 of 246 trains) and **65% on average on Media Distancia** (444 of 682), as ${link(U.renfe17, "Renfe's notice of 14 November")} also says; Iryo, 70% (${link(U.iryo17, "28 of 40 trains")}), and Ouigo, 65.38% (${link(U.ouigo17, "17 of 26")}). For Adif, there was still no resolution on ${link(U.ministryRail, "the Ministry's list")} on 18 November; SCF said traffic control kept rail traffic safe during the stoppages (${link(U.scf37, "notice 37, 16 November")}). There was no strike on the 19th: SCF called it off (${link(U.scf38, "notice 38")}).`,
      },
    },
    advice: {
      ca: [`Si has de viatjar en tren el 17, mira el dia abans l'horari de serveis mínims i, el mateix dia, ${link(U.rodaliesStatus, "l'estat del servei")}.`],
      es: [`Si tienes que viajar en tren el 17, mira la víspera el horario de servicios mínimos y, el mismo día, ${link(U.rodaliesStatus, "el estado del servicio")}.`],
      en: [`If you travel by train on the 17th, check the minimum-service timetable the day before and, on the day, ${link(U.rodaliesStatus, "the live service status")}.`],
    },
    sources: [
      {
        name: "Ordre EMT/ /2026, de 12 de novembre, per la qual es garanteix el servei essencial de transport de viatgers per ferrocarril a Catalunya (serveis de rodalies i regionals) que presta l'empresa Grupo Renfe (e-Tauler, 12/11/2026; al DOGC quan es publiqui)",
        url: U.treballMs,
        publisher: "Departament d'Empresa i Treball",
      },
      { name: "Huelga en Adif los días 17 y 19 de noviembre (comunicado 33, 06/11/2026)", url: U.scfAdif, publisher: "Sindicato de Circulación Ferroviario (SCF)" },
      { name: "SCFCOM 35: Las motivaciones de una negociación (12/11/2026)", url: U.scf35, publisher: "Sindicato de Circulación Ferroviario (SCF)" },
      { name: "Avances en seguridad y derechos que deben notarse en el trabajo (12/11/2026)", url: U.ccooRail17Still, publisher: "CCOO, Sector Ferroviario" },
      { name: "Encuentro con el ministro Carlos Cuerpo: Ni una tragedia más (05/11/2026)", url: U.semafCuerpo, publisher: "SEMAF" },
      { name: "Comunicado 80/2026: modificación de las fechas de huelga de noviembre de 2026 (04/11/2026)", url: U.alferro80, publisher: "ALFERRO" },
      { name: "Resoluciones de servicios mínimos ferroviarios", url: U.ministryRail, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
      { name: "Primer Real Decreto-ley aprobado: SEMAF mueve el paro del 12 al 23 de noviembre (10/11/2026)", url: U.semaf23, publisher: "SEMAF" },
      { name: "Convocatòria de vaga del dimarts 17 de novembre (actualitzat el 14/11/2026), amb l'horari de serveis mínims de cada línia", url: U.rodalies17, publisher: "Rodalies de Catalunya" },
      { name: "Resolución de 12 de noviembre de 2026: servicios mínimos en el Grupo Renfe el 17 de noviembre", url: U.ministryRenfe17, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
      { name: "Establecidos los servicios mínimos para la huelga convocada para el 17 de noviembre en el Grupo Renfe (14/11/2026)", url: U.renfe17, publisher: "Renfe" },
      { name: "Resolución de servicios mínimos en Intermodalidad de Levante (Iryo), 17 de noviembre de 2026", url: U.iryo17, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
      { name: "Resolución de servicios mínimos en Ouigo España, 17 de noviembre de 2026", url: U.ouigo17, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
      { name: "Reunión de trabajo con el Ministerio de Transportes; las movilizaciones por la Seguridad continúan (nº 2026-33, 14/11/2026)", url: U.semaf33, publisher: "SEMAF" },
      { name: "SCFCOM 37: Todos a la huelga (16/11/2026)", url: U.scf37, publisher: "Sindicato de Circulación Ferroviario (SCF)" },
      { name: "SCFCOM 38: Adif se compromete con todos los puntos de la convocatoria de huelga de SCF (17/11/2026)", url: U.scf38, publisher: "Sindicato de Circulación Ferroviario (SCF)" },
    ],
    // 11 Nov 2026: the Renfe guide follows the next rail strike (guideEntry): this one once 10 Nov is past.
    guide: "strikeRenfe",
  },
  {
    id: "vaga-educacio-2026-11-26",
    dates: ["2026-11-26"],
    scope: "education",
    affects: ["schools"],
    title: {
      ca: "vaga a l'educació (USTEC·STEs, CGT)",
      es: "huelga en la educación (USTEC·STEs, CGT)",
      en: "education strike (USTEC·STEs, CGT)",
    },
    // 26 Nov 2026 (strike day): "anunciada / announced" -> "convocada / called": the calls are registered (Ordre EMT/237/2026 names them)
    // and the strike is on; "announced" read as still to come. Tense-neutral, so it stays right once the day has passed.
    short: {
      ca: "vaga a l'educació convocada pels sindicats USTEC·STEs i CGT Ensenyament",
      es: "huelga en la educación convocada por los sindicatos USTEC·STEs y CGT Ensenyament",
      en: "education strike called by the teachers' unions USTEC·STEs and CGT Ensenyament",
    },
    label: { ca: "educació el 26 de novembre", es: "educación el 26 de noviembre", en: "schools on 26 November" },
    facts: {
      ca: [
        `**Convocatòria:** el sindicat docent USTEC·STEs, que la va anunciar el 28 d'octubre de 2026 en ${link(U.ustec26, "el seu comunicat «Aquest novembre, blindem la pública!»")} («El 26N, vaga educativa»), i CGT Ensenyament, que el mateix dia ${link(U.cgtEns26, "crida a preparar")} «la vaga educativa del 26 de novembre».`,
        `**Amb qui:** segons ${link(U.edu26Joint, "la nota de premsa conjunta del 28 d'octubre")}, el calendari de mobilitzacions el marquen USTEC·STEs, la CGT, La Intersindical, la COS i la CNT amb l'Assemblea Educativa de Catalunya, i el 26 de novembre hi consta com a «vaga de les treballadores de l'educació».`,
        `**Convocatòries registrades:** segons l'ordre de serveis mínims (${link(U.ordreEdu26, "Ordre EMT/237/2026, de 23 de novembre")}, DOGC núm. 9801, del 24 de novembre), USTEC, la COS i La Intersindical van registrar la convocatòria de vaga el 13 de novembre i la CGT, el 14.`,
        `**Dia i hores:** dijous 26 de novembre de 2026, dia lectiu, a tot Catalunya, «de les 00:00 hores i fins les 24:00 hores», cada treballador durant la seva jornada, segons ${link(U.cgtEns26Notice, "el preavís de vaga de la CGT")} que CGT Ensenyament va publicar el 18 de novembre (${link(U.cgtEns26Call, "«us convoquem a la vaga»")}).`,
        "**Qui hi està cridat:** segons aquest preavís, el personal docent i no docent dels centres educatius públics (també cuina, neteja i administració), les escoles bressol, els EAP i els CREETDIC, i el personal de lleure, menjador, acollida, extraescolars i transport escolar de les escoles públiques, privades i concertades.",
        `**Mediació, sense acord:** el matí del dijous 19 de novembre, el Departament d'Empresa i Treball va reunir el Departament d'Educació i els sindicats convocants en una mediació «amb l'objectiu d'intentar evitar la vaga». Segons ${link(U.ustecMediation26, "USTEC·STEs, el 20 de novembre")}, Educació s'hi va mostrar «incapaç de presentar ni una sola proposta», i la vaga continua convocada.`,
        `**El dissabte 21 de novembre** hi havia convocada una manifestació de la comunitat educativa a Barcelona, a les 12 h a la plaça d'Urquinaona: «Fem una crida a omplir els carrers de Barcelona el dissabte 21 de novembre, a les 12 h, a la plaça d'Urquinaona», segons ${link(U.ustec21n, "el manifest unitari que USTEC·STEs va publicar el 17 de novembre")}.`,
        `**Manifestació el dia 26:** a Barcelona, columnes a les 10.30 h des de la plaça d'Espanya i des del Clot i manifestació a les 12.30 h des de la plaça de Tetuan, segons ${link(U.ustec26All, "USTEC·STEs, el 23 de novembre")}.`,
        `**Vaga d'estudiants el mateix dia:** el Sindicat d'Estudiants convoca vaga d'estudiants per al dijous 26 de novembre (${link(U.students26, "«26N Vaga d'estudiants i de treballadores de l'ensenyament»")}, 19 de novembre). El seu ${link(U.students26Notice, "model de comunicació a la direcció del centre")} diu que la vaga «durarà la jornada lectiva d'aquell dia, tant al matí com a la tarda», i el seu bloc a la manifestació de Barcelona queda a les 11.45 h a la cantonada de la plaça de Tetuan amb el passeig de Sant Joan. Segons ${link(U.lode, "l'article 8 de la LODE")}, a partir de 3r d'ESO, i en els termes que fixi l'administració educativa, les decisions col·lectives de l'alumnat sobre l'assistència a classe no són falta de conducta ni se sancionen quan resulten de l'exercici del dret de reunió i es comuniquen abans a la direcció del centre.`,
      ],
      es: [
        `**Convocatoria:** el sindicato docente USTEC·STEs, que la anunció el 28 de octubre de 2026 en ${link(U.ustec26, "su comunicado «Aquest novembre, blindem la pública!»")} («El 26N, vaga educativa»), y CGT Ensenyament, que ese mismo día ${link(U.cgtEns26, "llama a preparar")} «la vaga educativa del 26 de novembre».`,
        `**Con quién:** según ${link(U.edu26Joint, "la nota de prensa conjunta del 28 de octubre")}, el calendario de movilizaciones lo marcan USTEC·STEs, la CGT, La Intersindical, la COS y la CNT con la Assemblea Educativa de Catalunya, y el 26 de noviembre figura en él como «vaga de les treballadores de l'educació» (huelga de las trabajadoras de la educación).`,
        `**Convocatorias registradas:** según la orden de servicios mínimos (${link(U.ordreEdu26, "Ordre EMT/237/2026, de 23 de noviembre")}, DOGC núm. 9801, del 24 de noviembre), USTEC, la COS y La Intersindical registraron la convocatoria de huelga el 13 de noviembre y la CGT, el 14.`,
        `**Día y horas:** jueves 26 de noviembre de 2026, día lectivo, en toda Cataluña, «de les 00:00 hores i fins les 24:00 hores» (de 0.00 a 24.00 h), cada trabajador durante su jornada, según ${link(U.cgtEns26Notice, "el preaviso de huelga de la CGT")} que CGT Ensenyament publicó el 18 de noviembre (${link(U.cgtEns26Call, "«us convoquem a la vaga»")}).`,
        "**A quién llama:** según ese preaviso, al personal docente y no docente de los centros educativos públicos (también cocina, limpieza y administración), las escuelas infantiles (escoles bressol), los EAP y los CREETDIC, y al personal de ocio, comedor, acogida, extraescolares y transporte escolar de las escuelas públicas, privadas y concertadas.",
        `**Mediación, sin acuerdo:** la mañana del jueves 19 de noviembre, el Departament d'Empresa i Treball reunió al Departament d'Educació y a los sindicatos convocantes en una mediación «amb l'objectiu d'intentar evitar la vaga» (con el objetivo de intentar evitar la huelga). Según ${link(U.ustecMediation26, "USTEC·STEs, el 20 de noviembre")}, Educació se mostró «incapaç de presentar ni una sola proposta» (incapaz de presentar una sola propuesta), y la huelga sigue convocada.`,
        `**El sábado 21 de noviembre** estaba convocada una manifestación de la comunidad educativa en Barcelona, a las 12 h en la plaza Urquinaona: «Fem una crida a omplir els carrers de Barcelona el dissabte 21 de novembre, a les 12 h, a la plaça d'Urquinaona», según ${link(U.ustec21n, "el manifiesto unitario que USTEC·STEs publicó el 17 de noviembre")}.`,
        `**Manifestación el día 26:** en Barcelona, columnas a las 10.30 h desde la plaza de España y desde El Clot y manifestación a las 12.30 h desde la plaza de Tetuán, según ${link(U.ustec26All, "USTEC·STEs, el 23 de noviembre")}.`,
        `**Huelga de estudiantes el mismo día:** el Sindicat d'Estudiants convoca huelga de estudiantes para el jueves 26 de noviembre (${link(U.students26, "«26N Vaga d'estudiants i de treballadores de l'ensenyament»")}, 19 de noviembre). Su ${link(U.students26Notice, "modelo de comunicación a la dirección del centro")} dice que la huelga «durarà la jornada lectiva d'aquell dia, tant al matí com a la tarda» (durará la jornada lectiva de ese día, mañana y tarde), y su bloque en la manifestación de Barcelona queda a las 11.45 h en la esquina de la plaza de Tetuán con el paseo de Sant Joan. Según ${link(U.lode, "el artículo 8 de la LODE")}, a partir de 3.º de ESO, y en los términos que fije la administración educativa, las decisiones colectivas del alumnado sobre la asistencia a clase no son falta de conducta ni se sancionan cuando resultan del ejercicio del derecho de reunión y se comunican antes a la dirección del centro.`,
      ],
      en: [
        `**Called by:** the teachers' union USTEC·STEs, which announced it on 28 October 2026 in ${link(U.ustec26, "its statement \"Aquest novembre, blindem la pública!\"")} ("El 26N, vaga educativa"), and CGT Ensenyament, which on the same day ${link(U.cgtEns26, "called on staff to prepare")} "la vaga educativa del 26 de novembre".`,
        `**With whom:** according to ${link(U.edu26Joint, "the joint press release of 28 October")}, the calendar of protests is set by USTEC·STEs, CGT, La Intersindical, COS and CNT together with the Assemblea Educativa de Catalunya, and it lists 26 November as a "vaga de les treballadores de l'educació" (a strike of education workers).`,
        `**Calls registered:** according to the minimum-services order (${link(U.ordreEdu26, "Order EMT/237/2026 of 23 November")}, in the DOGC, Catalonia's official gazette, no. 9801 of 24 November), USTEC, COS and La Intersindical registered their strike calls on 13 November and CGT on the 14th.`,
        `**Day and hours:** Thursday 26 November 2026, a school day, across Catalonia, "de les 00:00 hores i fins les 24:00 hores" (midnight to midnight), each worker during their own working day, according to ${link(U.cgtEns26Notice, "CGT's strike notice")}, which CGT Ensenyament published on 18 November (${link(U.cgtEns26Call, "\"us convoquem a la vaga\"")}, we call you out on strike).`,
        "**Who is called out:** according to that notice, teaching and non-teaching staff at state schools (kitchen, cleaning and office staff included), nursery schools (escoles bressol), the EAP and CREETDIC support teams, and the leisure, lunchtime, before- and after-school care, after-school activities and school-transport staff of state, private and concertada (state-funded private) schools.",
        `**Mediation, no agreement:** on the morning of Thursday 19 November, the Department of Business and Labour brought the Education Department and the unions calling the strike together for mediation "amb l'objectiu d'intentar evitar la vaga" (to try to avoid the strike). According to ${link(U.ustecMediation26, "USTEC·STEs on 20 November")}, the Education Department proved "incapaç de presentar ni una sola proposta" (unable to put forward a single proposal), and the strike is still on.`,
        `**On Saturday 21 November** a demonstration of the school community had been called in Barcelona, at 12 noon in Plaça d'Urquinaona: "Fem una crida a omplir els carrers de Barcelona el dissabte 21 de novembre, a les 12 h, a la plaça d'Urquinaona" (we call on everyone to fill the streets of Barcelona on Saturday 21 November at 12 noon in Plaça d'Urquinaona), according to ${link(U.ustec21n, "the unitary manifesto USTEC·STEs published on 17 November")}.`,
        `**March on the day:** in Barcelona, feeder marches at 10:30 from Plaça d'Espanya and from El Clot, then a demonstration at 12:30 from Plaça de Tetuan, according to ${link(U.ustec26All, "USTEC·STEs on 23 November")}.`,
        `**Students' strike on the same day:** the students' union Sindicat d'Estudiants has called a students' strike for Thursday 26 November (${link(U.students26, "\"26N Vaga d'estudiants i de treballadores de l'ensenyament\"")}, 19 November). Its ${link(U.students26Notice, "template notice to the head of each school")} says the strike "durarà la jornada lectiva d'aquell dia, tant al matí com a la tarda" (will last that day's whole school day, morning and afternoon), and its block at the Barcelona demonstration meets at 11:45 on the corner of Plaça de Tetuan and Passeig de Sant Joan. Under ${link(U.lode, "article 8 of the LODE")} (Spain's law on the right to education), from the third year of ESO (pupils aged about 14), and on the terms each education authority sets, pupils' collective decisions about attending class are not misconduct and are not punished when they result from the right of assembly and the school's head is told beforehand.`,
      ],
    },
    minimumServices: {
      // 23 Nov 2026: the order is out (e-Tauler 660276, signed and published that day; listed on Treball's page with the date 23/11/2026).
      // 24 Nov 2026: numbered, Ordre EMT/237/2026 (DOGC núm. 9801 of 24 Nov), cited by its ELI.
      status: "published",
      msShort: {
        ca: "Serveis mínims: una persona de la direcció i un docent per cada 3 aules",
        es: "Servicios mínimos: una persona de la dirección y un docente por cada 3 aulas",
        en: "Minimum services: one head-team member and one teacher per 3 classes",
      },
      text: {
        ca: `Els fixa l'${link(U.ordreEdu26, "Ordre EMT/237/2026")} del Departament d'Empresa i Treball, del 23 de novembre de 2026 (DOGC núm. 9801, del 24 de novembre), que també és a ${link(U.treballMs, "la llista de vagues amb serveis mínims")}. A cada centre educatiu públic, una persona de l'equip directiu (direcció, coordinació pedagògica, cap d'estudis o secretaria; a les llars d'infants, un membre del claustre) i, a més, a infantil, primària i secundària, «un docent per cada 3 unitats o aules»; a l'educació especial, el 50% de la plantilla, i a les llars d'infants, el 33%. Al lleure educatiu, el 50% del personal de monitoratge de menjador, de cuina, d'acollida, d'extraescolars, de les cases de colònies i d'atenció a l'alumnat amb necessitats educatives especials. Al complex educatiu de Tarragona, el 50% del personal de menjador i cuina, una persona de manteniment per torn i el servei habitual d'infermeria, de vigilància i del torn de nit dels tutors. La direcció de cada centre, un cop escoltat el comitè de vaga, designa qui fa els serveis mínims i li ho ha de comunicar formalment.`,
        es: `Los fija la ${link(U.ordreEdu26, "Ordre EMT/237/2026")} del Departament d'Empresa i Treball, del 23 de noviembre de 2026 (DOGC núm. 9801, del 24 de noviembre), que también está en ${link(U.treballMs, "la lista de huelgas con servicios mínimos")}. En cada centro educativo público, una persona del equipo directivo (dirección, coordinación pedagógica, jefatura de estudios o secretaría; en las escuelas infantiles, un miembro del claustro) y, además, en infantil, primaria y secundaria, «un docent per cada 3 unitats o aules» (un docente por cada 3 unidades o aulas); en educación especial, el 50% de la plantilla, y en las escuelas infantiles (llars d'infants), el 33%. En el ocio educativo, el 50% del personal de monitores de comedor, de cocina, de acogida, de extraescolares, de las casas de colonias y de atención al alumnado con necesidades educativas especiales. En el complejo educativo de Tarragona, el 50% del personal de comedor y cocina, una persona de mantenimiento por turno y el servicio habitual de enfermería, de vigilancia y del turno de noche de los tutores. La dirección de cada centro, tras escuchar al comité de huelga, designa quién hace los servicios mínimos y debe comunicárselo formalmente.`,
        en: `They are set by the Department of Business and Labour's ${link(U.ordreEdu26, "Order EMT/237/2026")} of 23 November 2026 (DOGC no. 9801 of 24 November), also on ${link(U.treballMs, "the list of strikes with minimum services")}. At each state school, one member of the head team (head teacher, head of studies, curriculum coordinator or school secretary; at nursery schools, one member of the teaching staff) plus, in infant, primary and secondary schools, "un docent per cada 3 unitats o aules" (one teacher for every 3 classes or classrooms); at special-needs schools, 50% of the staff, and at nursery schools (llars d'infants), 33%. In school leisure services, 50% of lunchtime monitors, kitchen, before-school care, after-school activities, school camp houses and support staff for pupils with special educational needs. At the Tarragona education complex, 50% of dining and kitchen staff, one maintenance worker per shift and the usual nursing, supervision and night-shift tutor service. Each school's management, after hearing the strike committee, names who covers the minimum services and must tell them formally.`,
      },
    },
    // 25 Nov 2026: the same facts in the past tense, for the guide's FAQ once the strike has passed (shown from 27 Nov). The present-tense
    // strings above ("Els fixa", "crida") stay for the page while the strike is to come; a test keeps the two in step.
    pastFaq: {
      who: {
        ca: `El sindicat docent USTEC·STEs, que la va anunciar el 28 d'octubre de 2026 en ${link(U.ustec26, "el seu comunicat «Aquest novembre, blindem la pública!»")} («El 26N, vaga educativa»), i CGT Ensenyament, que el mateix dia ${link(U.cgtEns26, "va cridar a preparar")} «la vaga educativa del 26 de novembre».`,
        es: `El sindicato docente USTEC·STEs, que la anunció el 28 de octubre de 2026 en ${link(U.ustec26, "su comunicado «Aquest novembre, blindem la pública!»")} («El 26N, vaga educativa»), y CGT Ensenyament, que ese mismo día ${link(U.cgtEns26, "llamó a preparar")} «la vaga educativa del 26 de novembre».`,
        en: `The teachers' union USTEC·STEs, which announced it on 28 October 2026 in ${link(U.ustec26, "its statement \"Aquest novembre, blindem la pública!\"")} ("El 26N, vaga educativa"), and CGT Ensenyament, which on the same day ${link(U.cgtEns26, "called on staff to prepare")} "la vaga educativa del 26 de novembre".`,
      },
      ms: {
        ca: `Els va fixar l'${link(U.ordreEdu26, "Ordre EMT/237/2026")} del Departament d'Empresa i Treball, del 23 de novembre de 2026 (DOGC núm. 9801, del 24 de novembre), que també figurava a ${link(U.treballMs, "la llista de vagues amb serveis mínims")}. A cada centre educatiu públic, una persona de l'equip directiu (direcció, coordinació pedagògica, cap d'estudis o secretaria; a les llars d'infants, un membre del claustre) i, a més, a infantil, primària i secundària, «un docent per cada 3 unitats o aules»; a l'educació especial, el 50% de la plantilla, i a les llars d'infants, el 33%. Al lleure educatiu, el 50% del personal de monitoratge de menjador, de cuina, d'acollida, d'extraescolars, de les cases de colònies i d'atenció a l'alumnat amb necessitats educatives especials. Al complex educatiu de Tarragona, el 50% del personal de menjador i cuina, una persona de manteniment per torn i el servei habitual d'infermeria, de vigilància i del torn de nit dels tutors. La direcció de cada centre, un cop escoltat el comitè de vaga, designava qui feia els serveis mínims i li ho havia de comunicar formalment.`,
        es: `Los fijó la ${link(U.ordreEdu26, "Ordre EMT/237/2026")} del Departament d'Empresa i Treball, del 23 de noviembre de 2026 (DOGC núm. 9801, del 24 de noviembre), que también figuraba en ${link(U.treballMs, "la lista de huelgas con servicios mínimos")}. En cada centro educativo público, una persona del equipo directivo (dirección, coordinación pedagógica, jefatura de estudios o secretaría; en las escuelas infantiles, un miembro del claustro) y, además, en infantil, primaria y secundaria, «un docent per cada 3 unitats o aules» (un docente por cada 3 unidades o aulas); en educación especial, el 50% de la plantilla, y en las escuelas infantiles (llars d'infants), el 33%. En el ocio educativo, el 50% del personal de monitores de comedor, de cocina, de acogida, de extraescolares, de las casas de colonias y de atención al alumnado con necesidades educativas especiales. En el complejo educativo de Tarragona, el 50% del personal de comedor y cocina, una persona de mantenimiento por turno y el servicio habitual de enfermería, de vigilancia y del turno de noche de los tutores. La dirección de cada centro, tras escuchar al comité de huelga, designaba quién hacía los servicios mínimos y debía comunicárselo formalmente.`,
        en: `They were set by the Department of Business and Labour's ${link(U.ordreEdu26, "Order EMT/237/2026")} of 23 November 2026 (DOGC no. 9801 of 24 November), also on ${link(U.treballMs, "the list of strikes with minimum services")}. At each state school, one member of the head team (head teacher, head of studies, curriculum coordinator or school secretary; at nursery schools, one member of the teaching staff) plus, in infant, primary and secondary schools, "un docent per cada 3 unitats o aules" (one teacher for every 3 classes or classrooms); at special-needs schools, 50% of the staff, and at nursery schools (llars d'infants), 33%. In school leisure services, 50% of lunchtime monitors, kitchen, before-school care, after-school activities, school camp houses and support staff for pupils with special educational needs. At the Tarragona education complex, 50% of dining and kitchen staff, one maintenance worker per shift and the usual nursing, supervision and night-shift tutor service. Each school's management, after hearing the strike committee, named who covered the minimum services and had to tell them formally.`,
      },
    },
    advice: {
      ca: ["Famílies: l'escola no tanca, però part del personal pot fer vaga. Amb els serveis mínims (una persona de la direcció i un docent per cada 3 aules, i la meitat del personal de menjador i d'acollida), pregunteu a l'escola què pot garantir aquell dia."],
      es: ["Familias: la escuela no cierra, pero parte del personal puede hacer huelga. Con los servicios mínimos (una persona de la dirección y un docente por cada 3 aulas, y la mitad del personal de comedor y de acogida), preguntad en la escuela qué puede garantizar ese día."],
      en: ["Parents: schools do not close, but some staff may strike. With the minimum services (one member of the head team and one teacher per 3 classes, and half the lunchtime and before-school care staff), ask your school what it can provide that day."],
    },
    sources: [
      { name: "Aquest novembre, blindem la pública! (28/10/2026)", url: U.ustec26, publisher: "USTEC·STEs" },
      { name: "Al novembre, tornem al carrer: el conflicte educatiu segueix viu! (28/10/2026)", url: U.cgtEns26, publisher: "CGT Ensenyament" },
      { name: "Nota de premsa conjunta: nou calendari de mobilitzacions aprovat a la 9a Assemblea Educativa de Catalunya (28/10/2026, PDF)", url: U.edu26Joint, publisher: "CGT Ensenyament" },
      { name: "Defensem una educació pública, inclusiva, democràtica i en català: manifest unitari del 21N (17/11/2026)", url: U.ustec21n, publisher: "USTEC·STEs" },
      { name: "Vaga educativa – 26 de novembre (18/11/2026)", url: U.cgtEns26Call, publisher: "CGT Ensenyament" },
      { name: "Preavís de vaga de la CGT per al 26 de novembre de 2026, adreçat al Departament d'Empresa i Treball (PDF)", url: U.cgtEns26Notice, publisher: "CGT Ensenyament" },
      { name: "Educació es presenta a la mediació sense proposta per evitar la vaga del 26N (20/11/2026)", url: U.ustecMediation26, publisher: "USTEC·STEs" },
      { name: "Informació de vagues amb serveis mínims: ordre del 23 de novembre de 2026, personal docent i no docent dels centres educatius públics i personal de lleure educatiu a les escoles (vaga del 26 de novembre)", url: U.treballMs, publisher: "Departament d'Empresa i Treball" },
      { name: "Tot el que cal saber de la vaga del 26N (23/11/2026)", url: U.ustec26All, publisher: "USTEC·STEs" },
      { name: "Ordre EMT/237/2026, de 23 de novembre: servei essencial del personal docent i no docent dels centres educatius públics i del personal de lleure educatiu (DOGC núm. 9801, 24/11/2026)", url: U.ordreEdu26, publisher: "Departament d'Empresa i Treball" },
      { name: "26N Vaga d'estudiants i de treballadores de l'ensenyament (19/11/2026)", url: U.students26, publisher: "Sindicat d'Estudiants" },
      { name: "Comunicació de la vaga d'estudiants del 26 de novembre de 2026 a la direcció del centre (PDF)", url: U.students26Notice, publisher: "Sindicat d'Estudiants" },
      { name: "Ley Orgánica 8/1985, reguladora del Derecho a la Educación (art. 8)", url: U.lode, publisher: "BOE" },
    ],
    guide: "strikeEducation",
  },
];

/* -------------------------------------------------------------------------- */
/* Called off before their day                                                */
/* -------------------------------------------------------------------------- */

/**
 * 20 Nov 2026: a strike called off before any of its days leaves STRIKES (so
 * the lead, the "what runs" table, the today page and the alert strip stop
 * naming it), but people still search for it until its day has passed. The
 * hub's lead and the guide that followed it (`guide`) print it from here, as
 * the Spain hub prints SPAIN_NOT_HAPPENING. (A day called off inside a strike
 * that still has other days stays a fact of that entry, as the 12th and the
 * 19th did.) Shown while `day` is on or after the as-of day.
 */
export interface CalledOffStrike {
  id: string;
  /** The day the strike was due (ISO). */
  day: string;
  /** The day the organiser called it off (ISO). */
  calledOffOn: string;
  /** The guide that covered it while it was called (strike-guides.ts). */
  guide?: B2Key;
  /** "... del dilluns 23 de novembre: desconvocada": the bold opening, no full stop. */
  title: Record<Locale, string>;
  /** The organiser's own words, linked, and what it means for travellers. */
  text: Record<Locale, string>;
  /** The section heading on the guide that followed it. */
  heading: Record<Locale, string>;
  /**
   * That guide's titles and description while the call-off is shown and the
   * entry it covers is past (strike-guides.ts restates no fact: they live here).
   * The description opens with the day, as the guide's descriptions do.
   */
  guideMeta?: Record<Locale, { seoTitle: string; title: string; excerpt: string; description: string }>;
  sources: StrikeSource[];
}

export const STRIKES_CALLED_OFF: CalledOffStrike[] = [
  {
    // 20 Nov 2026 (read that day): SEMAF nº 2026-38 (datePublished 2026-11-20T01:04:56+01:00) and nº 2026-39. The Generalitat's order of
    // 16 Nov for Rodalies (e-Tauler 659191) was still listed, unamended; no notice from Renfe or Rodalies about the call-off yet
    // (Rodalies' alterations list does not carry its 23N page, which still showed the strike, updated 19.11.2026).
    // 21 Nov 2026 (re-read): still no notice on Rodalies' alterations list, the unlisted 23N page unchanged (19.11.2026), 659191 still
    // "ACTIU" and not amended; SEMAF's newest item (20 Nov) calls an online assembly on the 23rd about the call-off.
    // 23 Nov 2026 (re-read, ~18:10 CET, the day itself): still no Renfe or Rodalies notice about the call-off (Renfe's feed: one new item, Gipuzkoa
    // Cercanías, 23 Nov; Rodalies' alterations list newest 18/11/2026; the unlisted 23N page still 19.11.2026); 659191 still "ACTIU".
    // 22 Nov 2026 (re-read, 13:20-13:40 CET): the same. Renfe's press room news feed (grupo.renfe.com, readable today): newest item 17 Nov,
    // nothing about the 23rd; Rodalies' alterations list: no strike notice (newest 18/11/2026); the unlisted 23N page unchanged (19.11.2026).
    id: "vaga-renfe-2026-11-23-desconvocada",
    day: "2026-11-23",
    calledOffOn: "2026-11-20",
    guide: "strikeRenfe",
    title: {
      ca: "La vaga de maquinistes del Grup Renfe (SEMAF) del dilluns 23 de novembre, desconvocada",
      es: "La huelga de maquinistas del Grupo Renfe (SEMAF) del lunes 23 de noviembre, desconvocada",
      en: "The Renfe Group train drivers' strike (SEMAF) on Monday 23 November is called off",
    },
    text: {
      ca: `El sindicat de maquinistes SEMAF ho va anunciar el 20 de novembre: «SEMAF ha procedido a la desconvocatoria de la jornada de huelga prevista para el próximo 23 de noviembre tras alcanzar un acuerdo», segons ${link(U.semaf38, "el seu comunicat 2026-38")}, que en ${link(U.semaf39, "el comunicat 2026-39")} qualifica d'«Acuerdo de fin de huelga». Sense vaga no hi ha serveis mínims: Rodalies, els regionals i la resta de trens de Renfe circulen amb l'horari habitual, llevat que Renfe avisi del contrari. El 23 de novembre Renfe i Rodalies encara no havien publicat cap avís sobre la decisió de SEMAF: abans de viatjar, mira ${link(U.rodaliesStatus, "l'estat del servei")}.`,
      es: `El sindicato de maquinistas SEMAF lo anunció el 20 de noviembre: «SEMAF ha procedido a la desconvocatoria de la jornada de huelga prevista para el próximo 23 de noviembre tras alcanzar un acuerdo», según ${link(U.semaf38, "su comunicado 2026-38")}, que en ${link(U.semaf39, "el comunicado 2026-39")} califica de «Acuerdo de fin de huelga». Sin huelga no hay servicios mínimos: Rodalies, los regionales y el resto de trenes de Renfe circulan con su horario habitual, salvo que Renfe avise de lo contrario. El 23 de noviembre Renfe y Rodalies aún no habían publicado ningún aviso sobre la decisión de SEMAF: antes de viajar, mira ${link(U.rodaliesStatus, "el estado del servicio")}.`,
      en: `The train drivers' union SEMAF announced it on 20 November: "SEMAF ha procedido a la desconvocatoria de la jornada de huelga prevista para el próximo 23 de noviembre tras alcanzar un acuerdo" (SEMAF has called off the strike day planned for 23 November after reaching an agreement), according to ${link(U.semaf38, "its notice 2026-38")}; ${link(U.semaf39, "notice 2026-39")} calls it an "Acuerdo de fin de huelga" (an agreement ending the strike). With no strike there are no minimum services: Rodalies, regional trains and the rest of Renfe's trains run to their usual timetable unless Renfe says otherwise. On 23 November neither Renfe nor Rodalies had yet published a notice about SEMAF's decision: before you travel, check ${link(U.rodaliesStatus, "the live service status")}.`,
    },
    heading: {
      ca: "Dilluns 23 de novembre: vaga de Renfe desconvocada",
      es: "Lunes 23 de noviembre: huelga de Renfe desconvocada",
      en: "Monday 23 November: Renfe strike called off",
    },
    // 20 Nov 2026 (docs/SEO_EXPERIMENTS.md): the Renfe guide's titles until the 23rd has passed; "huelga renfe 23 noviembre" first.
    guideMeta: {
      ca: {
        seoTitle: "Vaga Renfe i Rodalies 23 novembre 2026: desconvocada",
        title: "Vaga de Renfe i Rodalies del 23 de novembre de 2026: desconvocada. Trens amb l'horari habitual",
        excerpt: "SEMAF ha desconvocat la vaga de maquinistes de Renfe del 23 de novembre de 2026: què vol dir per a Rodalies i els trens, i la vaga anterior.",
        description: "Dilluns 23 de novembre: SEMAF ha desconvocat la vaga de maquinistes de Renfe. Rodalies, regionals i AVE, amb l'horari habitual llevat d'avís de Renfe.",
      },
      es: {
        seoTitle: "Huelga Renfe y Rodalies 23 de noviembre: desconvocada",
        title: "Huelga de Renfe y Rodalies del 23 de noviembre de 2026: desconvocada. Trenes con su horario habitual",
        excerpt: "SEMAF ha desconvocado la huelga de maquinistas de Renfe del 23 de noviembre de 2026: qué significa para Rodalies y los trenes, y la huelga anterior.",
        description: "Lunes 23 de noviembre: SEMAF ha desconvocado la huelga de maquinistas de Renfe. Rodalies, regionales y AVE, con su horario habitual salvo aviso de Renfe.",
      },
      en: {
        seoTitle: "Renfe and Rodalies strike 23 November 2026: called off",
        title: "Renfe and Rodalies strike on 23 November 2026: called off. Trains run to the usual timetable",
        excerpt: "SEMAF has called off the Renfe train drivers' strike on 23 November 2026: what it means for Rodalies and other trains, and the previous strike.",
        description: "Monday 23 November: SEMAF has called off the Renfe train drivers' strike. Rodalies, regional and AVE trains run as usual unless Renfe says otherwise.",
      },
    },
    sources: [
      { name: "Desconvocamos la huelga del 23 de noviembre tras conseguir todas las reivindicaciones (nº 2026-38, 20/11/2026)", url: U.semaf38, publisher: "SEMAF" },
      { name: "Análisis del Acuerdo de Desconvocatoria de Huelga de SEMAF (nº 2026-39, 20/11/2026)", url: U.semaf39, publisher: "SEMAF" },
      { name: "Alteracions del servei", url: U.rodaliesStatus, publisher: "Rodalies de Catalunya" },
    ],
  },
];

/** The called-off strikes worth saying on `asOf`: already called off, and their day not passed. */
export function calledOffStrikes(asOf: string = STRIKES_AS_OF, list: CalledOffStrike[] = STRIKES_CALLED_OFF): CalledOffStrike[] {
  return list.filter((item) => item.calledOffOn <= asOf && item.day >= asOf);
}

/** "**La vaga ..., desconvocada.** El sindicat ...": one sentence block per call-off, for a lead or a paragraph. */
export function calledOffLine(item: CalledOffStrike, locale: Locale): string {
  return `**${item.title[locale]}.** ${item.text[locale]}`;
}

/* -------------------------------------------------------------------------- */
/* Date logic (deterministic: only STRIKES_AS_OF decides upcoming vs past)    */
/* -------------------------------------------------------------------------- */

/** An indefinite strike nobody has recorded as over. */
export function isOpen(strike: Strike): boolean {
  return Boolean(strike.indefinite) && !strike.indefinite?.endedOn;
}

/** The last day of action; for an indefinite strike, the day it ended (or its first day while it is open). */
export function lastDay(strike: Strike): string {
  return strike.indefinite?.endedOn ?? strike.dates[strike.dates.length - 1] ?? "";
}

/** Upcoming or under way on `asOf`; past from the day after its last day. An open indefinite strike is never past. */
export function isUpcoming(strike: Strike, asOf: string): boolean {
  return isOpen(strike) || lastDay(strike) >= asOf;
}

/** Whether `asOf` is a day of action: one of its dates, or any day of an indefinite strike once it has begun. */
export function isOnDay(strike: Strike, asOf: string): boolean {
  if (strike.indefinite) return (strike.dates[0] ?? "") <= asOf && (isOpen(strike) || asOf <= lastDay(strike));
  return strike.dates.includes(asOf);
}

/** The entry's own sentence for one of its days (`dayNotes`), or undefined when the day is like the rest. */
export function strikeDayNote(strike: Strike, day: string, locale: Locale): string | undefined {
  return strike.dayNotes?.[day]?.[locale];
}

/** Days between two ISO dates (b - a). */
function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);
}

/** An open indefinite strike must be re-checked on the organiser at least this often. */
export const OPEN_STRIKE_RECHECK_DAYS = 7;

/** Open indefinite strikes the page has not re-checked for more than a week on `today`. */
export function unrecheckedOpenStrikes(today: string, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): Strike[] {
  return strikes.filter((strike) => isOpen(strike) && daysBetween(asOf, today) > OPEN_STRIKE_RECHECK_DAYS);
}

export function upcomingStrikes(asOf: string, strikes: Strike[] = STRIKES): Strike[] {
  return strikes.filter((strike) => isUpcoming(strike, asOf)).sort((a, b) => (a.dates[0] ?? "").localeCompare(b.dates[0] ?? ""));
}

export function pastStrikes(asOf: string, strikes: Strike[] = STRIKES): Strike[] {
  return strikes.filter((strike) => !isUpcoming(strike, asOf)).sort((a, b) => lastDay(b).localeCompare(lastDay(a)));
}

/**
 * The entry a guide covers on `asOf` (11 Nov 2026). Several entries may point
 * at one guide (the Renfe guide's path has no day: it follows the next rail
 * strike): of those, in date order, the first still to come, else the last.
 * Only that entry's card links the guide, so the hub links it once.
 */
export function guideEntry(guide: B2Key, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): Strike | undefined {
  const own = strikes.filter((strike) => strike.guide === guide).sort((a, b) => (a.dates[0] ?? "").localeCompare(b.dates[0] ?? ""));
  return own.find((strike) => isUpcoming(strike, asOf)) ?? own[own.length - 1];
}

/** The guide this entry's card links: its own `guide`, while the guide covers it. */
export function linkedGuide(strike: Strike, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): B2Key | undefined {
  return strike.guide && guideEntry(strike.guide, asOf, strikes)?.id === strike.id ? strike.guide : undefined;
}

/** The civil date in Catalonia for an instant. Used by the staleness test only. */
export function madridDate(instant: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(instant);
}

/**
 * Strikes the page would still call upcoming although their last day is
 * before `today`: the module was not brought up to date after them.
 */
export function staleStrikes(today: string, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): Strike[] {
  return upcomingStrikes(asOf, strikes).filter((strike) => !isOpen(strike) && lastDay(strike) < today);
}

const AND: Record<Locale, string> = { ca: " i ", es: " y ", en: " and " };
const FROM: Record<Locale, string> = { ca: "des del ", es: "desde el ", en: "from " };
const TO: Record<Locale, string> = { ca: " fins al ", es: " hasta el ", en: " to " };

/**
 * "dijous 29 d'octubre de 2026" / "divendres 30 d'octubre i dilluns 2 de
 * novembre de 2026"; an indefinite strike: "des del dimecres 28 d'octubre de
 * 2026", or "des del ... fins al ..." once it has ended.
 */
export function strikeDays(strike: Strike, locale: Locale): string {
  if (strike.indefinite) {
    const first = strike.dates[0] ?? "";
    const end = strike.indefinite.endedOn;
    if (!end) return `${FROM[locale]}${dayDate(first, locale)}`;
    return `${FROM[locale]}${dayDate(first, locale, first.slice(0, 4) !== end.slice(0, 4))}${TO[locale]}${dayDate(end, locale)}`;
  }
  const last = strike.dates.length - 1;
  // 17 Nov 2026: three or more consecutive days read as a range ("des del dilluns 16 de novembre fins al divendres 27 de novembre de 2026").
  const first = strike.dates[0] ?? "";
  const end = strike.dates[last] ?? "";
  if (last >= 2 && strike.dates.every((iso, index) => iso === addDays(first, index))) {
    return `${FROM[locale]}${dayDate(first, locale, first.slice(0, 4) !== end.slice(0, 4))}${TO[locale]}${dayDate(end, locale)}`;
  }
  return andList(strike.dates.map((iso, index) => dayDate(iso, locale, index === last)), locale);
}

/** "A i B"; from three items on, "A, B i C". */
export function andList(items: string[], locale: Locale): string {
  return items.length <= 2 ? items.join(AND[locale]) : `${items.slice(0, -1).join(", ")}${AND[locale]}${items[items.length - 1]}`;
}

/** "del dimarts 10 ..." / "de la vaga indefinida ..." : after "Serveis mínims". */
function strikeRef(strike: Strike, locale: Locale): string {
  const days = strikeDays(strike, locale);
  if (strike.indefinite) return { ca: `de la ${strike.title.ca}`, es: `de la ${strike.title.es}`, en: `for the ${strike.title.en}` }[locale];
  // 27 Nov 2026: a run of days already reads "des del ... fins al ..." (strikeDays): no second "del" / "on" before it.
  if (days.startsWith(FROM[locale])) return days;
  return { ca: caDel(days), es: `del ${days}`, en: `on ${days}` }[locale];
}

/** "el dimarts 10 ..." / "durant la vaga indefinida ...": after "Què cal fer". */
function strikeWhen(strike: Strike, locale: Locale): string {
  const days = strikeDays(strike, locale);
  if (strike.indefinite) return { ca: `durant la ${strike.title.ca}`, es: `durante la ${strike.title.es}`, en: `during the ${strike.title.en}` }[locale];
  if (days.startsWith(FROM[locale])) return days;
  return { ca: `el ${days}`, es: `el ${days}`, en: `on ${days}` }[locale];
}

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The line to the Spain-wide strikes calendar (strikes-spain.ts), in the reader's own language. */
/**
 * 17 Nov 2026: the one-day pages ("¿Hay huelga el jueves 19 / el viernes 20?",
 * strike-days-1920n.ts), linked from both hubs until their day has passed.
 * 19 Nov 2026: and Monday 23 (SEMAF at Renfe, Correos) and Thursday 26
 * (education in Catalonia), strike-days-2326n.ts. In date order.
 */
export const STRIKE_DAY_PAGES: readonly { day: string; key: B2Key }[] = [
  { day: "2026-11-19", key: "strike19n" },
  { day: "2026-11-20", key: "strike20n" },
  { day: "2026-11-23", key: "strike23n" },
  { day: "2026-11-26", key: "strike26n" },
];

const DAY_PAGES_LEAD: Record<Locale, string> = { ca: "Dia a dia:", es: "Día a día:", en: "Day by day:" };

/** " Día a día: [¿Hay huelga el jueves 19…?](…) · […]" for the day pages still to come on `asOf`, or "". */
export function strikeDayPagesLine(locale: Locale, asOf: string): string {
  const pages = STRIKE_DAY_PAGES.filter((page) => page.day >= asOf);
  if (pages.length === 0) return "";
  return ` **${DAY_PAGES_LEAD[locale]}** ${pages.map((page) => b2link(page.key, locale, B2_TITLES[page.key][locale])).join(" · ")}`;
}

/**
 * 24 Nov 2026: the anchor the strike hubs, the Spain hub and the 17 Nov rail
 * page use for the Renfe guide, which is the standing "is there a Renfe or
 * Rodalies strike now?" page while no rail strike is to come (rail-strike-
 * next.ts). "huelga Renfe" / "vaga Renfe" first: the queries it answers.
 */
export const RENFE_STANDING_ANCHOR: Record<Locale, string> = {
  ca: "Vaga Renfe i Rodalies: hi ha vaga ara? La propera vaga de trens",
  es: "Huelga Renfe y Rodalies: ¿hay huelga ahora? La próxima huelga de trenes",
  en: "Renfe and Rodalies strike: is there one now? The next train strike",
};

export const SPAIN_HUB_LINE: Record<Locale, string> = {
  ca: `Les vagues de tot Espanya, amb la data, qui les convoca i els serveis mínims, són al ${b2link("strikesSpain", "ca", "calendari de vagues a Espanya")}.`,
  es: `Las huelgas de toda España, con su fecha, quién las convoca y sus servicios mínimos, están en el ${b2link("strikesSpain", "es", "calendario de huelgas en España")}.`,
  en: `Strikes across the whole of Spain, with their dates, who calls them and their minimum services, are in the ${b2link("strikesSpain", "en", "Spain strikes calendar")}.`,
};

/* -------------------------------------------------------------------------- */
/* Metadata                                                                   */
/* -------------------------------------------------------------------------- */

const DESCRIPTION_LIMIT = 155;

// 3 Nov 2026: the closing line says "today" (avui/hoy), the word the hub's
// top queries carry ("huelga hoy", "hoy hay huelga", "vaga avui"); ES drops
// "oficiales" so Renfe's 10 and 12 Nov still fit beside the general strike.

const DESCRIPTION: Record<Locale, { prefix: string; base: string; fallback: string }> = {
  ca: {
    prefix: "Vagues: ",
    base: "Què funciona avui i serveis mínims oficials.",
    fallback: "Què funciona a Catalunya els dies de vaga: Rodalies, metro, bus, escoles i salut, qui fixa els serveis mínims i on es publiquen.",
  },
  es: {
    prefix: "Huelgas: ",
    base: "Qué funciona hoy y servicios mínimos.",
    fallback: "Qué funciona en Cataluña los días de huelga: Rodalies, metro, bus, escuelas y salud, quién fija los servicios mínimos y dónde se publican.",
  },
  en: {
    prefix: "Strikes: ",
    base: "What runs in Barcelona today and official minimum services.",
    fallback: "What runs in Barcelona and Catalonia on strike days: Rodalies, metro, buses, schools and health, and where official minimum services are published.",
  },
};

/** General strikes first, then strikes in progress, then those touching more services, then by date. */
function descriptionRank(strike: Strike): number[] {
  return [strike.scope === "general" ? 0 : 1, isOpen(strike) ? 0 : 1, -strike.affects.length];
}

/**
 * The meta description names the strikes in progress and the next ones,
 * general strikes first, as many as fit in 155 characters, printed in date
 * order. With none upcoming it falls back to the evergreen line.
 */
export function strikesDescription(locale: Locale, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): string {
  const { prefix, base, fallback } = DESCRIPTION[locale];
  const ranked = [...upcomingStrikes(asOf, strikes)].sort((a, b) => {
    const ra = descriptionRank(a);
    const rb = descriptionRank(b);
    for (let i = 0; i < ra.length; i += 1) if (ra[i] !== rb[i]) return (ra[i] ?? 0) - (rb[i] ?? 0);
    return (a.dates[0] ?? "").localeCompare(b.dates[0] ?? "");
  });
  const chosen: Strike[] = [];
  const compose = (picked: Strike[]) =>
    `${prefix}${[...picked].sort((a, b) => (a.dates[0] ?? "").localeCompare(b.dates[0] ?? "")).map((s) => s.label[locale]).join(", ")}. ${base}`;
  for (const strike of ranked) {
    if (compose([...chosen, strike]).length <= DESCRIPTION_LIMIT) chosen.push(strike);
  }
  return chosen.length > 0 ? compose(chosen) : fallback;
}

export const STRIKES_META: Record<Locale, { path: string; title: string; seoTitle: string; excerpt: string }> = {
  ca: {
    path: "guies/vaga-avui-catalunya",
    title: "Vaga avui i demà a Catalunya: què funciona, serveis mínims i calendari de vagues",
    seoTitle: "Vaga avui i demà a Catalunya: què funciona i serveis mínims",
    excerpt:
      "Les vagues en curs i les properes que afecten Catalunya, què funciona cada dia (Rodalies, metro, bus, sanitat, escoles) i els serveis mínims oficials.",
  },
  es: {
    path: "guias/huelga-hoy-cataluna",
    title: "Huelga hoy y mañana en Cataluña: qué funciona, servicios mínimos y calendario de huelgas",
    seoTitle: "Huelga hoy y mañana en Cataluña: qué funciona y calendario",
    excerpt:
      "Las huelgas en curso y las próximas que afectan a Cataluña, qué funciona cada día (Rodalies, metro, bus, sanidad, colegios) y los servicios mínimos oficiales.",
  },
  en: {
    path: "guides/strike-barcelona-catalonia-today",
    title: "Barcelona and Catalonia strike today: trains, metro, what runs and the next strikes",
    seoTitle: "Barcelona strike today: trains, metro and what runs",
    excerpt:
      "Strikes under way and coming up in Barcelona and Catalonia, what runs on each day (trains, metro, buses, health, schools) and the official minimum services.",
  },
};

/* -------------------------------------------------------------------------- */
/* Copy                                                                       */
/* -------------------------------------------------------------------------- */

type Copy = {
  /** Strikes under way on the as-of day. */
  leadNow: (items: string, date: string) => string;
  /**
   * 16 Nov 2026: a strike on the day after the as-of date ("huelga mañana" is
   * this hub's top query family, 0 clicks at 5-6). The as-of date is named in
   * the same sentence, so "mañana" is never read without its day.
   */
  leadTomorrow: (day: string, items: string, checked: string) => string;
  leadNoneNow: (date: string) => string;
  /** Strikes that start after the as-of day. */
  leadNext: (items: string) => string;
  leadNone: (date: string) => string;
  /** `refs`: "del dimarts 10 ... i del dimecres 11 ...". */
  pending: (refs: string) => string;
  /** "Metro, bus and FGC": `refs` of the strikes that touch them, or none. */
  cityTransport: (refs: string[]) => string;
  runsHeading: string;
  runsCaption: string;
  runsHeaders: [string, string];
  services: Record<ServiceKey, string>;
  noStrike: string;
  runsNote: (date: string) => string;
  keyFactsTitle: string;
  /** One sentence under the answer: the daily page, which works out today's strikes, holiday and Rodalies notices. */
  today: string;
  dataTitle: string;
  data: string;
  /** `ref`: "del dimarts 10 ..." / "de la vaga indefinida ...". */
  msHeading: (ref: string) => string;
  /** `when`: "el dimarts 10 ..." / "durant la vaga indefinida ...". */
  adviceHeading: (when: string) => string;
  pastHeading: string;
  pastIntro: string;
  msLabel: string;
  /** Label of the last item of a strike's facts when it has a guide of its own. */
  guideLabel: string;
  howHeading: string;
  how: string[];
  whenHeading: string;
  when: string;
  refHeading: string;
  ref: string;
  refWarningTitle: string;
  refWarning: string;
  whereHeading: string;
  tableCaption: string;
  tableHeaders: string[];
  tableRows: string[][];
  tableNote: string;
  travelHeading: string;
  travel: string[];
  familiesHeading: string;
  families: string[];
  faqToday: (items: string, date: string) => string;
  faqTodayNone: (date: string) => string;
  faqTodayQ: string;
  faqMsQ: (when: string) => string;
  /**
   * 24 Nov 2026: the plain answer for the as-of day and the three after it
   * (`strikeDayAnswers`), for "el 25 de noviembre hay huelga" (306 impressions
   * at 9.4), "huelga 24 noviembre 2026" (8.7), "mañana hay huelga" and "vaga
   * 27 novembre": one line per day, naming the day, saying first whether a
   * general or transport strike is called and then which strikes are on.
   */
  daysHeading: (from: string, to: string) => string;
  daysIntro: (checked: string) => string;
  dayToday: (day: string) => string;
  dayTomorrow: (day: string) => string;
  /** No general strike and none that touches trains, metro, buses or FGC that day. Lower case, no full stop. */
  dayNoTransport: string;
  /** No strike of any kind that day. Lower case, no full stop. */
  dayNoStrike: string;
  /** The strikes on a day without a general or transport strike. */
  dayYes: (items: string) => string;
  /** The strikes on a day with a general or transport strike. Lower case. */
  dayStrike: (items: string) => string;
  faqDayQ: (day: string) => string;
  faqDayChecked: (checked: string) => string;
  /**
   * 28 Nov 2026 (audit action 3, docs/SEO_EXPERIMENTS.md): the body's first
   * heading in the query's words ("vaga mañana en cataluña", "mañana hay
   * huelga", "huelga mañana" at 8.2-8.7), answered by the day-dependent
   * `strikeTomorrow` block from the render day (`strikeTomorrowLine`).
   */
  tomorrowHeading: string;
  tomorrowId: string;
  faqStatic: { question: string; answer: string }[];
};

const COPY: Record<Locale, Copy> = {
  ca: {
    leadNow: (items, date) => `**Vagues en curs a Catalunya el ${date}, segons les fonts oficials:** ${items}.`,
    leadTomorrow: (day, items, checked) => `**Demà, ${day}, hi ha vaga** (fonts oficials revisades ${caEl(checked)}): ${items}.`,
    leadNoneNow: (date) => `**El ${date} no hi havia cap vaga en curs a Catalunya a les fonts oficials.**`,
    leadNext: (items) => `**Properes vagues:** ${items}.`,
    leadNone: (date) => `**No hi ha cap vaga anunciada que afecti Catalunya a les fonts oficials consultades ${caEl(date)}.** Quan se'n convoqui una, l'afegirem aquí amb els serveis mínims oficials.`,
    pending: (refs) => `Els serveis mínims ${refs} encara no s'han publicat: es fixen per ordre o resolució pocs dies abans.`,
    cityTransport: (refs) =>
      refs.length === 0
        ? "**Metro, bus i FGC:** cap d'aquestes vagues no els afecta."
        : `**Metro, bus i FGC:** de totes aquestes vagues, només els ${refs.length === 1 ? "afecta la" : "afecten les"} ${refs.join(" i ")}.`,
    runsHeading: "Què funciona: les vagues anunciades, servei per servei",
    runsCaption: "Quines vagues anunciades afecten cada servei",
    runsHeaders: ["Servei", "Vagues anunciades que l'afecten"],
    services: {
      rodalies: "Rodalies i regionals",
      metroBus: "Metro i autobusos de TMB",
      fgcTram: "FGC i tramvia",
      longDistance: "Alta velocitat i llarga distància (Renfe, Ouigo)",
      health: "Hospitals, CAP i urgències",
      schools: "Escoles i llars d'infants",
    },
    noStrike: "Cap vaga anunciada",
    runsNote: (date) => `Consultat ${caEl(date)}. Els serveis mínims de cada vaga són a la seva secció, més avall.`,
    keyFactsTitle: "Les vagues, d'un cop d'ull",
    today: `Si només vols saber què passa avui, [${TODAY_NAME.ca}](${todayPath("ca")}) diu en una sola pàgina si hi ha vaga, si és festiu i quins avisos té Rodalies.`,
    dataTitle: verifiedLine("ca", STRIKES_VERIFIED),
    data: "Només hi posem el que publiquen els sindicats convocants, els operadors i el DOGC o el BOE, i no el que avança la premsa. Cada vaga té la seva secció, amb data, i quan passa queda a la llista de vagues anteriors.",
    msHeading: (ref) => `Serveis mínims ${ref}`,
    adviceHeading: (when) => `Què cal fer ${when}`,
    pastHeading: "Vagues anteriors",
    pastIntro: "El que s'havia anunciat i publicat abans de cada vaga, tal com era a les fonts oficials.",
    msLabel: "Serveis mínims",
    guideLabel: "Tot sobre aquesta vaga",
    howHeading: "Com funcionen els serveis mínims a Catalunya",
    how: [
      `El dret de vaga el reconeix ${link(U.constitution, "l'article 28.2 de la Constitució")}, que també demana que la llei garanteixi «el mantenimiento de los servicios esenciales de la comunidad». El ${link(U.rdl17, "Reial decret llei 17/1977")} hi afegeix dues regles: una vaga s'ha de comunicar a l'empresa i a l'autoritat laboral amb cinc dies naturals d'antelació, o deu si afecta serveis públics (articles 3 i 4), i l'autoritat governativa pot acordar les mesures necessàries per assegurar el funcionament dels serveis (article 10.2). Per això una vaga que afecta serveis públics, com el transport, s'anuncia com a mínim deu dies abans.`,
      `A Catalunya, d'acord amb el ${link(U.decret120, "Decret 120/1995")}, els fixa la persona titular del Departament d'Empresa i Treball, tant en les vagues d'empreses i entitats que presten serveis essencials de competència de la Generalitat com en les del personal de la mateixa Generalitat, tal com recullen les ordres de serveis mínims publicades al DOGC. Ho fa amb una ordre per a cada vaga que fixa, servei per servei, un percentatge o una plantilla mínima: transport de viatgers, urgències i hospitals, centres de salut, escoles, farmàcies de guàrdia, aigua, llum i gas, o la mateixa Administració.`,
      `Els serveis de l'Estat, com els trens d'alta velocitat i de llarga distància, tenen els serveis mínims que fixa el Govern espanyol: per a la vaga d'Ouigo de la tardor del 2026, el Ministeri de Transports. Pel que fa als aeroports, les ordres de la Generalitat només fixen l'operativa dels que gestiona ella, Lleida-Alguaire i Andorra-la Seu d'Urgell: per als vols del Prat, Girona i Reus, que són d'Aena, el que compta és el que publiquin Aena i la companyia aèria. Les vagues del personal de terra d'aquests aeroports també tenen els serveis mínims que fixa el Ministeri de Transports: per a la vaga indefinida convocada per CGT a Groundforce, al Prat, des del 4 d'agost de 2026, ${link(U.groundforce, "la seva resolució")} protegia al novembre el 77% dels vols que atén aquesta empresa amb les Balears, les Canàries, Ceuta i Melilla, el 55% dels internacionals i dels nacionals a més de cinc hores en transport públic i el 34% de la resta, i va ser vigent fins al 30 de novembre de 2026. L'1 de desembre de 2026 la llista del Ministeri no en publicava cap de nova.`,
      `Un cop publicada l'ordre, cada empresa, després d'escoltar el comitè de vaga, designa les persones que han de cobrir els serveis mínims, preferentment entre les que no fan vaga, i els ho ha de comunicar de manera formal (article 2 de l'${link(U.emt201, "Ordre EMT/201/2024")}). Els serveis de seguretat i manteniment de les instal·lacions no són serveis mínims: els fixa cada empresa després d'escoltar la representació dels treballadors.`,
    ],
    whenHeading: "Quan es publiquen",
    when: `Molt a prop de la vaga. Per a la vaga general del 8 de març de 2024, l'${link(U.emt38, "Ordre EMT/38/2024")} es va signar el 5 de març i el DOGC la va publicar el 6; per a la del 27 de setembre de 2024, l'Ordre EMT/201/2024 es va signar el 25 i el DOGC la va publicar el mateix dia 27. Després, cada operador publica els seus horaris: per a la vaga de Renfe del 29 d'octubre de 2026, l'avís de Rodalies amb els percentatges ja era actualitzat el dia 26.`,
    refHeading: "Què va fixar l'ordre d'una vaga general anterior (només com a referència)",
    ref: "Per a la vaga general del 27 de setembre de 2024, l'Ordre EMT/201/2024 va fixar el **85% del servei** a Rodalies i regionals, al metro, als autobusos de TMB, a FGC, al tramvia i a la resta del transport urbà i interurbà, inclòs l'autobús entre Barcelona i l'aeroport. A les escoles, una persona de l'equip directiu per centre i, a més, dos docents per cada quatre grups a infantil i primària, un per cada tres a secundària i el 50% de la plantilla a l'educació especial i a les llars d'infants. Als hospitals, el funcionament normal de les urgències i de les unitats especials (cures intensives, diàlisi, parts, radioteràpia i quimioteràpia); als centres d'atenció fora de l'hospital, l'atenció urgent en el seu horari habitual, i les farmàcies de guàrdia, obertes.",
    refWarningTitle: "No és una previsió per a l'11 de novembre",
    refWarning: "Aquella ordre justificava els percentatges, entre altres raons, perquè la vaga no l'havien convocada «altres associacions sindicals que disposen de més àmplia representativitat en el teixit laboral català». La de l'11 de novembre la convoquen CCOO i UGT, i l'ordre pot fixar percentatges diferents.",
    whereHeading: "On es publiquen els serveis mínims de cada servei",
    tableCaption: "Qui fixa els serveis mínims i on es consulten",
    tableHeaders: ["Servei", "Qui els fixa", "On es consulten"],
    tableRows: [
      ["Rodalies i regionals", "Generalitat (Departament d'Empresa i Treball)", `${link(U.rodaliesStatus, "rodalies.gencat.cat")}, amb l'horari de cada línia`],
      ["Alta velocitat i llarga distància (Renfe, Ouigo)", "Govern espanyol", `${link(U.renfe, "renfe.com")} i ${link(U.ouigo, "ouigo.com")}`],
      ["Metro i autobusos de TMB", "Generalitat", `${link(U.tmb, "tmb.cat")}, avisos de servei`],
      ["FGC", "Generalitat", link(U.fgc, "fgc.cat")],
      ["Vols del Prat, Girona i Reus", "L'operativa d'Aena no és a les ordres de la Generalitat", `${link(U.aena, "Infovuelos d'Aena")} i la teva companyia aèria`],
      ["Escoles i llars d'infants", "Generalitat", "L'escola informa les famílies"],
      ["Hospitals, centres de salut i farmàcies de guàrdia", "Generalitat", "El teu centre de salut o hospital"],
      ["L'ordre sencera", "Departament d'Empresa i Treball", link(U.dogc, "DOGC")],
    ],
    tableNote: "Comprovat el 27 d'octubre de 2026. Les ordres de la Generalitat també cobreixen el tramvia i la resta d'autobusos urbans i interurbans.",
    travelHeading: "Què fer si has de viatjar un dia de vaga",
    travel: [
      "**Mira l'operador el vespre abans i el mateix matí.** Les ordres permeten repartir el percentatge de manera desigual al llarg del dia, així que no tots els trens o autobusos de la teva hora hi seran.",
      "**Evita l'hora punta si pots** i compta amb trens i andanes més plens que de costum.",
      "**No totes les vagues ho aturen tot.** Una vaga de maquinistes de Renfe no afecta el metro ni FGC; una vaga general pot afectar-ho tot alhora.",
      "**Si et cancel·len el tren o el vol**, el canvi o la devolució depèn de l'operador: segueix el que publiqui al seu web o t'enviï per correu.",
      `**Per anar a l'aeroport**, mira l'estat del vol a la teva companyia o a Infovuelos d'Aena, i les alternatives per arribar-hi a ${b2link("airport", "ca", "la guia de l'aeroport al centre de Barcelona")}.`,
      `**Hi ha vaga de Renfe ara?** ${b2link("strikeRenfe", "ca", RENFE_STANDING_ANCHOR.ca)}.`,
      `**Si vas amb Rodalies**, mira [els avisos de la teva línia avui](${rodaliesHub("ca")}), llegits en directe de Rodalies de Catalunya.`,
      `**Els dies normals**, ${b2link("hours", "ca", "l'horari del metro i del NitBus")} i ${b2link("transport", "ca", "quina targeta de transport et convé")}.`,
    ],
    familiesHeading: "Què han de saber les famílies",
    families: [
      "Quan la vaga inclou l'ensenyament, com la de l'11 de novembre, les escoles no tanquen: l'ordre de serveis mínims hi fixa un mínim de personal, i és l'escola qui explica a les famílies què pot garantir aquell dia. En paraules de l'ordre del 2024, els serveis mínims garanteixen «un servei de vigilància i atenció» per als alumnes que hi vagin.",
      "El menjador i el transport escolar també hi tenen serveis mínims: el 2024, el 50% del personal de menjador i activitats complementàries, i el transport escolar mantingut cap a les escoles d'infantil i primària sense transport públic alternatiu.",
    ],
    faqTodayQ: "Hi ha vaga avui a Catalunya?",
    faqToday: (items, date) => `Aquesta pàgina es va actualitzar el ${date}. Les vagues anunciades que afecten Catalunya, en curs i properes, són: ${items}.`,
    faqTodayNone: (date) => `Aquesta pàgina es va actualitzar el ${date} i en aquell moment no hi havia cap vaga anunciada que afectés Catalunya a les fonts oficials que seguim.`,
    faqMsQ: (when) => `Quins serveis mínims hi ha ${when}?`,
    daysHeading: (from, to) => `Dia a dia: hi ha vaga ${caDel(from)} ${caAl(to)}?`,
    daysIntro: (checked) => `El que consta a les fonts oficials revisades ${caEl(checked)}, dia per dia. Si canvia res, ho actualitzem aquí.`,
    dayToday: (day) => `Avui, ${day}`,
    dayTomorrow: (day) => `Demà, ${day}`,
    dayNoTransport: "no hi ha cap vaga general ni de transport convocada a Catalunya (ni a Rodalies i Renfe, ni al metro, als autobusos de TMB o a FGC)",
    dayNoStrike: "no hi ha cap vaga convocada a Catalunya a les fonts oficials, ni general ni de transport",
    dayYes: (items) => `Sí que hi ha: ${items}.`,
    dayStrike: (items) => `hi ha vaga: ${items}.`,
    faqDayQ: (day) => `Hi ha vaga el ${day} a Catalunya?`,
    faqDayChecked: (checked) => `Fonts oficials revisades ${caEl(checked)}.`,
    tomorrowHeading: STRIKE_TOMORROW_ANCHOR.ca,
    tomorrowId: STRIKE_TOMORROW_ID.ca,
    faqStatic: [
      { question: "Qui fixa els serveis mínims a Catalunya?", answer: "El Departament d'Empresa i Treball de la Generalitat, per ordre publicada al DOGC, en els serveis de competència de la Generalitat: Rodalies, metro, autobusos, FGC, escoles, sanitat pública i la mateixa Administració. Els serveis de l'Estat, com l'alta velocitat i la llarga distància, els fixa el Govern espanyol." },
      { question: "Quan es publiquen els serveis mínims?", answer: "Pocs dies abans de la vaga. A les vagues generals del 2024, l'ordre es va signar dos o tres dies abans i el DOGC la va publicar entre dos dies abans i el mateix dia de la vaga." },
      { question: "Funciona el metro els dies de vaga?", answer: "Si la vaga afecta TMB, el metro funciona amb els serveis mínims que fixi la Generalitat; a la vaga general del 27 de setembre de 2024 van ser el 85% del servei. Una vaga només de Renfe no atura el metro." },
      { question: "Obren les escoles els dies de vaga general?", answer: "Sí. L'ordre de serveis mínims hi fixa un mínim de personal per centre, i és l'escola qui informa les famílies del que pot garantir." },
    ],
  },
  es: {
    leadNow: (items, date) => `**Huelgas en curso en Cataluña el ${date}, según las fuentes oficiales:** ${items}.`,
    leadTomorrow: (day, items, checked) => `**Mañana, ${day}, hay huelga** (fuentes oficiales revisadas el ${checked}): ${items}.`,
    leadNoneNow: (date) => `**El ${date} no había ninguna huelga en curso en Cataluña en las fuentes oficiales.**`,
    leadNext: (items) => `**Próximas huelgas:** ${items}.`,
    leadNone: (date) => `**No hay ninguna huelga anunciada que afecte a Cataluña en las fuentes oficiales consultadas el ${date}.** Cuando se convoque una, la añadiremos aquí con los servicios mínimos oficiales.`,
    pending: (refs) => `Los servicios mínimos ${refs} aún no se han publicado: se fijan por orden o resolución pocos días antes.`,
    cityTransport: (refs) =>
      refs.length === 0
        ? "**Metro, bus y FGC:** no les afecta ninguna de estas huelgas."
        : `**Metro, bus y FGC:** de todas estas huelgas, solo les ${refs.length === 1 ? "afecta la" : "afectan las"} ${refs.join(" y ")}.`,
    runsHeading: "Qué funciona: las huelgas anunciadas, servicio por servicio",
    runsCaption: "Qué huelgas anunciadas afectan a cada servicio",
    runsHeaders: ["Servicio", "Huelgas anunciadas que le afectan"],
    services: {
      rodalies: "Rodalies y regionales",
      metroBus: "Metro y autobuses de TMB",
      fgcTram: "FGC y tranvía",
      longDistance: "Alta velocidad y larga distancia (Renfe, Ouigo)",
      health: "Hospitales, CAP y urgencias",
      schools: "Colegios y guarderías",
    },
    noStrike: "Ninguna huelga anunciada",
    runsNote: (date) => `Consultado el ${date}. Los servicios mínimos de cada huelga están en su sección, más abajo.`,
    keyFactsTitle: "Las huelgas, de un vistazo",
    today: `Si solo quieres saber qué pasa hoy, [${TODAY_NAME.es}](${todayPath("es")}) dice en una sola página si hay huelga, si es festivo y qué avisos tiene Rodalies.`,
    dataTitle: verifiedLine("es", STRIKES_VERIFIED),
    data: "Solo ponemos lo que publican los sindicatos convocantes, los operadores y el DOGC o el BOE, no lo que adelanta la prensa. Cada huelga tiene su sección, con fecha, y cuando pasa queda en la lista de huelgas anteriores.",
    msHeading: (ref) => `Servicios mínimos ${ref}`,
    adviceHeading: (when) => `Qué hacer ${when}`,
    pastHeading: "Huelgas anteriores",
    pastIntro: "Lo que se había anunciado y publicado antes de cada huelga, tal como estaba en las fuentes oficiales.",
    msLabel: "Servicios mínimos",
    guideLabel: "Todo sobre esta huelga",
    howHeading: "Cómo funcionan los servicios mínimos en Cataluña",
    how: [
      `El derecho de huelga lo reconoce ${link(U.constitution, "el artículo 28.2 de la Constitución")}, que también pide que la ley garantice «el mantenimiento de los servicios esenciales de la comunidad». El ${link(U.rdl17, "Real Decreto-ley 17/1977")} añade dos reglas: una huelga debe comunicarse a la empresa y a la autoridad laboral con cinco días naturales de antelación, o diez si afecta a servicios públicos (artículos 3 y 4), y la autoridad gubernativa puede acordar las medidas necesarias para asegurar el funcionamiento de los servicios (artículo 10.2). Por eso una huelga que afecta a servicios públicos, como el transporte, se anuncia como mínimo diez días antes.`,
      `En Cataluña, de acuerdo con el ${link(U.decret120, "Decret 120/1995")}, los fija la persona titular del Departament d'Empresa i Treball, tanto en las huelgas de empresas y entidades que prestan servicios esenciales de competencia de la Generalitat como en las del personal de la propia Generalitat, tal como recogen las órdenes de servicios mínimos publicadas en el DOGC. Lo hace con una orden para cada huelga que fija, servicio por servicio, un porcentaje o una plantilla mínima: transporte de viajeros, urgencias y hospitales, centros de salud, escuelas, farmacias de guardia, agua, luz y gas, o la propia Administración.`,
      `Los servicios del Estado, como los trenes de alta velocidad y de larga distancia, tienen los servicios mínimos que fija el Gobierno de España: para la huelga de Ouigo del otoño de 2026, el Ministerio de Transportes. En cuanto a los aeropuertos, las órdenes de la Generalitat solo fijan la operativa de los que gestiona ella, Lleida-Alguaire y Andorra-La Seu d'Urgell: para los vuelos de El Prat, Girona y Reus, que son de Aena, lo que cuenta es lo que publiquen Aena y la compañía aérea. Las huelgas del personal de tierra de esos aeropuertos también tienen los servicios mínimos que fija el Ministerio de Transportes: para la huelga indefinida convocada por CGT en Groundforce, en El Prat, desde el 4 de agosto de 2026, ${link(U.groundforce, "su resolución")} protegía en noviembre el 77% de los vuelos que atiende esa empresa con Baleares, Canarias, Ceuta y Melilla, el 55% de los internacionales y de los nacionales a más de cinco horas en transporte público y el 34% del resto, y estuvo vigente hasta el 30 de noviembre de 2026. El 1 de diciembre de 2026 la lista del Ministerio no publicaba ninguna nueva.`,
      `Una vez publicada la orden, cada empresa, tras escuchar al comité de huelga, designa a las personas que deben cubrir los servicios mínimos, preferentemente entre las que no hacen huelga, y se lo tiene que comunicar de forma formal (artículo 2 de la ${link(U.emt201, "Ordre EMT/201/2024")}). Los servicios de seguridad y mantenimiento de las instalaciones no son servicios mínimos: los fija cada empresa tras escuchar a la representación de los trabajadores.`,
    ],
    whenHeading: "Cuándo se publican",
    when: `Muy cerca de la huelga. Para la huelga general del 8 de marzo de 2024, la ${link(U.emt38, "Ordre EMT/38/2024")} se firmó el 5 de marzo y el DOGC la publicó el 6; para la del 27 de septiembre de 2024, la Ordre EMT/201/2024 se firmó el 25 y el DOGC la publicó el mismo día 27. Después, cada operador publica sus horarios: para la huelga de Renfe del 29 de octubre de 2026, el aviso de Rodalies con los porcentajes ya estaba actualizado el día 26.`,
    refHeading: "Qué fijó la orden de una huelga general anterior (solo como referencia)",
    ref: "Para la huelga general del 27 de septiembre de 2024, la Ordre EMT/201/2024 fijó el **85% del servicio** en Rodalies y regionales, el metro, los autobuses de TMB, FGC, el tranvía y el resto del transporte urbano e interurbano, incluido el autobús entre Barcelona y el aeropuerto. En las escuelas, una persona del equipo directivo por centro y, además, dos docentes por cada cuatro grupos en infantil y primaria, uno por cada tres en secundaria y el 50% de la plantilla en educación especial y en las guarderías. En los hospitales, el funcionamiento normal de las urgencias y de las unidades especiales (cuidados intensivos, diálisis, partos, radioterapia y quimioterapia); en los centros de atención fuera del hospital, la atención urgente en su horario habitual, y las farmacias de guardia, abiertas.",
    refWarningTitle: "No es una previsión para el 11 de noviembre",
    refWarning: "Aquella orden justificaba los porcentajes, entre otras razones, porque la huelga no la habían convocado «altres associacions sindicals que disposen de més àmplia representativitat en el teixit laboral català». La del 11 de noviembre la convocan CCOO y UGT, y la orden puede fijar porcentajes distintos.",
    whereHeading: "Dónde se publican los servicios mínimos de cada servicio",
    tableCaption: "Quién fija los servicios mínimos y dónde se consultan",
    tableHeaders: ["Servicio", "Quién los fija", "Dónde se consultan"],
    tableRows: [
      ["Rodalies y regionales", "Generalitat (Departament d'Empresa i Treball)", `${link(U.rodaliesStatus, "rodalies.gencat.cat")}, con el horario de cada línea`],
      ["Alta velocidad y larga distancia (Renfe, Ouigo)", "Gobierno de España", `${link(U.renfe, "renfe.com")} y ${link(U.ouigo, "ouigo.com")}`],
      ["Metro y autobuses de TMB", "Generalitat", `${link(U.tmb, "tmb.cat")}, avisos de servicio`],
      ["FGC", "Generalitat", link(U.fgc, "fgc.cat")],
      ["Vuelos de El Prat, Girona y Reus", "La operativa de Aena no está en las órdenes de la Generalitat", `${link(U.aena, "Infovuelos de Aena")} y tu compañía aérea`],
      ["Escuelas y guarderías", "Generalitat", "La escuela informa a las familias"],
      ["Hospitales, centros de salud y farmacias de guardia", "Generalitat", "Tu centro de salud u hospital"],
      ["La orden completa", "Departament d'Empresa i Treball", link(U.dogc, "DOGC")],
    ],
    tableNote: "Comprobado el 27 de octubre de 2026. Las órdenes de la Generalitat también cubren el tranvía y el resto de autobuses urbanos e interurbanos.",
    travelHeading: "Qué hacer si tienes que viajar un día de huelga",
    travel: [
      "**Mira el operador la noche antes y la misma mañana.** Las órdenes permiten repartir el porcentaje de forma desigual a lo largo del día, así que no todos los trenes o autobuses de tu hora estarán.",
      "**Evita la hora punta si puedes** y cuenta con trenes y andenes más llenos de lo habitual.",
      "**No todas las huelgas lo paran todo.** Una huelga de maquinistas de Renfe no afecta al metro ni a FGC; una huelga general puede afectar a todo a la vez.",
      "**Si te cancelan el tren o el vuelo**, el cambio o la devolución depende del operador: sigue lo que publique en su web o te envíe por correo.",
      `**Para ir al aeropuerto**, mira el estado del vuelo en tu compañía o en Infovuelos de Aena, y las alternativas para llegar en ${b2link("airport", "es", "la guía del aeropuerto al centro de Barcelona")}.`,
      `**¿Hay huelga de Renfe ahora?** ${b2link("strikeRenfe", "es", RENFE_STANDING_ANCHOR.es)}.`,
      `**Si vas en Rodalies**, mira [los avisos de tu línea hoy](${rodaliesHub("es")}), leídos en directo de Rodalies de Catalunya.`,
      `**Los días normales**, ${b2link("hours", "es", "el horario del metro y del NitBus")} y ${b2link("transport", "es", "qué tarjeta de transporte te conviene")}.`,
    ],
    familiesHeading: "Qué deben saber las familias",
    families: [
      "Cuando la huelga incluye la enseñanza, como la del 11 de noviembre, las escuelas no cierran: la orden de servicios mínimos fija un mínimo de personal, y es la escuela quien explica a las familias qué puede garantizar ese día. En palabras de la orden de 2024, los servicios mínimos garantizan «un servei de vigilància i atenció» para los alumnos que asistan.",
      "El comedor y el transporte escolar también tienen servicios mínimos: en 2024, el 50% del personal de comedor y actividades complementarias, y el transporte escolar mantenido hacia las escuelas de infantil y primaria sin transporte público alternativo.",
    ],
    faqTodayQ: "¿Hay huelga hoy en Cataluña?",
    faqToday: (items, date) => `Esta página se actualizó el ${date}. Las huelgas anunciadas que afectan a Cataluña, en curso y próximas, son: ${items}.`,
    faqTodayNone: (date) => `Esta página se actualizó el ${date} y en ese momento no había ninguna huelga anunciada que afectara a Cataluña en las fuentes oficiales que seguimos.`,
    faqMsQ: (when) => `¿Qué servicios mínimos hay ${when}?`,
    daysHeading: (from, to) => `Día a día: ¿hay huelga del ${from} al ${to}?`,
    daysIntro: (checked) => `Lo que consta en las fuentes oficiales revisadas el ${checked}, día por día. Si cambia algo, lo actualizamos aquí.`,
    dayToday: (day) => `Hoy, ${day}`,
    dayTomorrow: (day) => `Mañana, ${day}`,
    dayNoTransport: "no hay ninguna huelga general ni de transporte convocada en Cataluña (ni en Rodalies y Renfe, ni en el metro, los autobuses de TMB o FGC)",
    dayNoStrike: "no hay ninguna huelga convocada en Cataluña en las fuentes oficiales, ni general ni de transporte",
    dayYes: (items) => `Sí hay: ${items}.`,
    dayStrike: (items) => `hay huelga: ${items}.`,
    faqDayQ: (day) => `¿Hay huelga el ${day} en Cataluña?`,
    faqDayChecked: (checked) => `Fuentes oficiales revisadas el ${checked}.`,
    tomorrowHeading: STRIKE_TOMORROW_ANCHOR.es,
    tomorrowId: STRIKE_TOMORROW_ID.es,
    faqStatic: [
      { question: "¿Quién fija los servicios mínimos en Cataluña?", answer: "El Departament d'Empresa i Treball de la Generalitat, por orden publicada en el DOGC, en los servicios de competencia de la Generalitat: Rodalies, metro, autobuses, FGC, escuelas, sanidad pública y la propia Administración. Los servicios del Estado, como la alta velocidad y la larga distancia, los fija el Gobierno de España." },
      { question: "¿Cuándo se publican los servicios mínimos?", answer: "Pocos días antes de la huelga. En las huelgas generales de 2024, la orden se firmó dos o tres días antes y el DOGC la publicó entre dos días antes y el mismo día de la huelga." },
      { question: "¿Funciona el metro los días de huelga?", answer: "Si la huelga afecta a TMB, el metro funciona con los servicios mínimos que fije la Generalitat; en la huelga general del 27 de septiembre de 2024 fueron el 85% del servicio. Una huelga solo de Renfe no para el metro." },
      { question: "¿Abren los colegios los días de huelga general?", answer: "Sí. La orden de servicios mínimos fija un mínimo de personal por centro, y es la escuela quien informa a las familias de lo que puede garantizar." },
    ],
  },
  en: {
    leadNow: (items, date) => `**Strikes under way in Barcelona and Catalonia on ${date}, according to the official sources:** ${items}.`,
    leadTomorrow: (day, items, checked) => `**Tomorrow, ${day}, there is a strike** (official sources checked on ${checked}): ${items}.`,
    leadNoneNow: (date) => `**On ${date} no strike was under way in Catalonia, according to the official sources.**`,
    leadNext: (items) => `**Coming up:** ${items}.`,
    leadNone: (date) => `**No strike affecting Catalonia had been announced in the official sources checked on ${date}.** When one is called, we will add it here with the official minimum services.`,
    pending: (refs) => `Minimum services ${refs} have not been published yet: they are set by an order or resolution a few days before.`,
    cityTransport: (refs) =>
      refs.length === 0
        ? "**Metro, buses and FGC:** none of these strikes affects them."
        : `**Metro, buses and FGC:** of these strikes, only the ${refs.join(" and the ")} ${refs.length === 1 ? "affects" : "affect"} them.`,
    runsHeading: "What runs: the announced strikes, service by service",
    runsCaption: "Which announced strikes affect each service",
    runsHeaders: ["Service", "Announced strikes that affect it"],
    services: {
      rodalies: "Rodalies and regional trains",
      metroBus: "TMB metro and buses",
      fgcTram: "FGC and tram",
      longDistance: "High-speed and long-distance trains (Renfe, Ouigo)",
      health: "Hospitals, health centres and A&E",
      schools: "Schools and nurseries",
    },
    noStrike: "No strike announced",
    runsNote: (date) => `Checked on ${date}. Each strike's minimum services are in its own section below.`,
    keyFactsTitle: "The strikes at a glance",
    today: `If you only need today, [${TODAY_NAME.en}](${todayPath("en")}) shows on one page whether there is a strike, whether it is a public holiday and what Rodalies is warning about.`,
    dataTitle: verifiedLine("en", STRIKES_VERIFIED),
    data: "We only print what the unions calling a strike, the operators and the official gazettes (DOGC, BOE) publish, never what the press reports ahead of them. Each strike has its own dated section, which moves to the list of past strikes once it is over.",
    msHeading: (ref) => `Minimum services ${ref}`,
    adviceHeading: (when) => `What to do ${when}`,
    pastHeading: "Past strikes",
    pastIntro: "What had been announced and published before each strike, as it stood in the official sources.",
    msLabel: "Minimum services",
    guideLabel: "Everything about this strike",
    howHeading: "How minimum services work in Catalonia",
    how: [
      `The right to strike is recognised by ${link(U.constitution, "Article 28.2 of the Spanish Constitution")}, which also requires the law to guarantee "el mantenimiento de los servicios esenciales de la comunidad" (that the community's essential services keep running). ${link(U.rdl17, "Royal Decree-Law 17/1977")} adds two rules: a strike must be notified to the employer and the labour authority five calendar days ahead, or ten if it affects public services (Articles 3 and 4), and the government authority may take the measures needed to keep services running (Article 10.2). That is why a strike affecting public services, such as transport, is announced at least ten days in advance.`,
      `In Catalonia, under ${link(U.decret120, "Decree 120/1995")}, they are set by the head of the Generalitat's Department of Business and Labour (Departament d'Empresa i Treball), both for strikes at companies that provide essential services within the Generalitat's powers and for strikes by the Generalitat's own staff, as the minimum-services orders published in the DOGC state. The department issues one order per strike, setting a percentage or a minimum headcount service by service: public transport, A&E and hospitals, health centres, schools, duty pharmacies, water, electricity and gas, and the administration itself.`,
      `State services such as high-speed and long-distance trains get their minimum services from the Spanish government: for Ouigo's strike in autumn 2026, the Ministry of Transport. As for airports, the Generalitat's orders only set the operations of the two it runs itself, Lleida-Alguaire and Andorra-La Seu d'Urgell: for flights at Barcelona-El Prat, Girona and Reus, which Aena runs, what counts is what Aena and your airline publish. Strikes by ground staff at those airports also get their minimum services from the Ministry of Transport: for the indefinite strike CGT called at Groundforce, at El Prat, from 4 August 2026, ${link(U.groundforce, "its resolution")} protected, in November, 77% of the flights that company handles to and from the Balearic and Canary Islands, Ceuta and Melilla, 55% of international flights and of domestic ones over five hours away by public transport, and 34% of the rest; it ran until 30 November 2026. On 1 December 2026 the Ministry's list carried no new one.`,
      `Once the order is out, each employer, after hearing the strike committee, names the staff who must cover the minimum services, preferably people who are not striking, and must notify them formally (Article 2 of ${link(U.emt201, "Order EMT/201/2024")}). Safety and maintenance cover for premises and equipment is not a minimum service: each employer sets it after hearing the workers' representatives.`,
    ],
    whenHeading: "When they are published",
    when: `Very close to the strike. For the general strike of 8 March 2024, ${link(U.emt38, "Order EMT/38/2024")} was signed on 5 March and published in the DOGC on the 6th; for the one on 27 September 2024, Order EMT/201/2024 was signed on the 25th and published in the DOGC on the day itself, the 27th. Each operator then publishes its timetables: for the Renfe strike of 29 October 2026, Rodalies' notice with the percentages had already been updated on the 26th.`,
    refHeading: "What an earlier general strike's order set (for reference only)",
    ref: "For the general strike of 27 September 2024, Order EMT/201/2024 set **85% of normal service** on Rodalies and regional trains, the metro, TMB buses, FGC, the tram and all other urban and interurban transport, including the bus between Barcelona and the airport. In schools, one member of the management team per school plus two teachers for every four classes in nursery and primary, one for every three in secondary, and 50% of staff in special education and nurseries. In hospitals, A&E and the special units (intensive care, dialysis, maternity, radiotherapy and chemotherapy) ran normally; health centres outside hospitals kept urgent care during their usual hours, and duty pharmacies stayed open.",
    refWarningTitle: "This is not a forecast for 11 November",
    refWarning: "That order justified its percentages partly because the strike had not been called by \"altres associacions sindicals que disposen de més àmplia representativitat en el teixit laboral català\" (other unions with wider representation among Catalan workers). The 11 November strike is called by CCOO and UGT, so the order may set different percentages.",
    whereHeading: "Where each service publishes its minimum services",
    tableCaption: "Who sets minimum services and where to check them",
    tableHeaders: ["Service", "Who sets them", "Where to check"],
    tableRows: [
      ["Rodalies and regional trains", "Generalitat (Department of Business and Labour)", `${link(U.rodaliesStatus, "rodalies.gencat.cat")}, with a timetable for each line`],
      ["High-speed and long-distance (Renfe, Ouigo)", "Spanish government", `${link(U.renfe, "renfe.com")} and ${link(U.ouigo, "ouigo.com")}`],
      ["TMB metro and buses", "Generalitat", `${link(U.tmb, "tmb.cat")}, service notices`],
      ["FGC", "Generalitat", link(U.fgc, "fgc.cat")],
      ["Flights at Barcelona-El Prat, Girona and Reus", "Aena's operations are not in the Generalitat's orders", `${link(U.aena, "Aena's Infovuelos")} and your airline`],
      ["Schools and nurseries", "Generalitat", "Your school tells families"],
      ["Hospitals, health centres and duty pharmacies", "Generalitat", "Your health centre or hospital"],
      ["The full order", "Department of Business and Labour", link(U.dogc, "DOGC")],
    ],
    tableNote: "Checked on 27 October 2026. The Generalitat's orders also cover the tram and all other urban and interurban buses.",
    travelHeading: "What to do if you have to travel on a strike day",
    travel: [
      "**Check the operator the evening before and that morning.** The orders let operators spread the percentage unevenly over the day, so not every train or bus at your usual time will run.",
      "**Avoid the peak if you can**, and expect fuller trains and platforms than usual.",
      "**Not every strike stops everything.** A Renfe drivers' strike does not touch the metro or FGC; a general strike can affect all of them at once.",
      "**If your train or flight is cancelled**, changes and refunds depend on the operator: follow what it publishes on its website or emails you.",
      `**Going to the airport?** Check your flight with your airline or on Aena's Infovuelos, and the ways to get there in ${b2link("airport", "en", "our airport to city centre guide")}.`,
      `**Is there a Renfe strike now?** ${b2link("strikeRenfe", "en", RENFE_STANDING_ANCHOR.en)}.`,
      `**Travelling on Rodalies?** Check [today's notices for your line](${rodaliesHub("en")}), read live from Rodalies de Catalunya.`,
      `**On normal days**, see ${b2link("hours", "en", "Barcelona metro and night bus hours")} and ${b2link("transport", "en", "which transport pass to buy")}.`,
    ],
    familiesHeading: "What parents need to know",
    families: [
      "When a strike includes education, as the one on 11 November does, schools do not close: the minimum-services order sets a minimum number of staff, and your school tells families what it can provide that day. In the words of the 2024 order, minimum services guarantee \"un servei de vigilància i atenció\" (supervision and care) for the pupils who attend.",
      "School meals and school buses also get minimum services: in 2024, 50% of lunchtime and after-school staff, and school transport kept running to nursery and primary schools with no public transport alternative.",
    ],
    faqTodayQ: "Is there a strike in Barcelona or Catalonia today?",
    faqToday: (items, date) => `This page was last updated on ${date}. The strikes announced that affect Catalonia, under way or coming up, are: ${items}.`,
    faqTodayNone: (date) => `This page was last updated on ${date}, when no strike affecting Catalonia had been announced in the official sources we follow.`,
    faqMsQ: (when) => `What minimum services are there ${when}?`,
    daysHeading: (from, to) => `Day by day: is there a strike from ${from} to ${to}?`,
    daysIntro: (checked) => `What the official sources showed when we checked them on ${checked}, one day at a time. If anything changes, we update it here.`,
    dayToday: (day) => `Today, ${day}`,
    dayTomorrow: (day) => `Tomorrow, ${day}`,
    dayNoTransport: "no general strike and no transport strike is called in Catalonia (not on Rodalies or Renfe trains, nor on the metro, TMB buses or FGC)",
    dayNoStrike: "no strike is called in Catalonia in the official sources, general or transport",
    dayYes: (items) => `Strikes that day: ${items}.`,
    dayStrike: (items) => `there is a strike: ${items}.`,
    faqDayQ: (day) => `Is there a strike on ${day} in Catalonia?`,
    faqDayChecked: (checked) => `Official sources checked on ${checked}.`,
    tomorrowHeading: STRIKE_TOMORROW_ANCHOR.en,
    tomorrowId: STRIKE_TOMORROW_ID.en,
    faqStatic: [
      { question: "Who sets minimum services in Catalonia?", answer: "The Generalitat's Department of Business and Labour, by an order published in the DOGC, for services within the Generalitat's powers: Rodalies, metro, buses, FGC, schools, public healthcare and the Catalan administration. State services such as high-speed and long-distance trains get theirs from the Spanish government." },
      { question: "When are minimum services published?", answer: "A few days before the strike. In the 2024 general strikes the order was signed two or three days before, and the DOGC published it between two days before and the day of the strike itself." },
      { question: "Does the Barcelona metro run during a strike?", answer: "If the strike covers TMB, the metro runs the minimum service the Generalitat sets; in the general strike of 27 September 2024 that was 85% of normal service. A Renfe-only strike does not stop the metro." },
      { question: "Are schools open during a general strike?", answer: "Yes. The minimum-services order sets a minimum number of staff per school, and the school tells families what it can provide." },
    ],
  },
};

/* -------------------------------------------------------------------------- */
/* Body                                                                       */
/* -------------------------------------------------------------------------- */

const RELATED = ["hours", "transport", "airport", "holidayToday", "shops"] as const;

const strip = (text: string) => text.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

function heading(level: 2 | 3, text: string, id?: string): Block {
  return { type: "heading", level, text, ...(id ? { id } : {}) } as Block;
}

/** "vaga del dimecres 11 ..." / the title of an indefinite strike: for the metro, bus and FGC line. */
function strikeName(strike: Strike, locale: Locale): string {
  if (strike.indefinite) return strike.title[locale];
  const days = strikeDays(strike, locale);
  return { ca: `vaga ${caDel(days)}`, es: `huelga del ${days}`, en: `strike on ${days}` }[locale];
}

/** The services whose strike a traveller calls "a transport strike". */
const TRANSPORT_KEYS: ServiceKey[] = ["rodalies", "metroBus", "fgcTram", "longDistance"];

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** Whether the strike is a general one or touches trains, metro, buses or FGC. */
export function isTransportStrike(strike: Strike): boolean {
  return strike.scope === "general" || strike.affects.some((key) => TRANSPORT_KEYS.includes(key));
}

export interface StrikeDayAnswer {
  /** ISO day. */
  day: string;
  /** "Hoy, martes 24 de noviembre de 2026", "Mañana, miércoles 25 …", "Jueves 26 …": the day is always named. */
  label: string;
  /** The plain answer for that day: first whether a general or transport strike is called, then the strikes that are on. */
  text: string;
  /** A general strike, or one that touches transport, is on that day. */
  transport: boolean;
  strikes: Strike[];
}

/**
 * 24 Nov 2026: "is there a strike on the 24th, the 25th, the 26th, the 27th?",
 * one answer per day from the as-of day, worked out from the same entries as
 * the rest of the page (`isOnDay`). A day with no general strike and none
 * that touches transport says so first; the day's own strikes follow, the
 * one-day ones before the long and the open-ended ones. An open-ended strike
 * counts on every day ahead: it has no end until its entry says so.
 */
const daySpan = (strike: Strike) => (strike.indefinite ? Number.MAX_SAFE_INTEGER : strike.dates.length);

/** The first day of a span of days as a heading says it: "martes 24" when the last day is in the same month (which then names it once), else "lunes 30 de noviembre". */
export function spanStart(first: string, last: string, locale: Locale): string {
  return first.slice(0, 7) === last.slice(0, 7) ? `${WEEKDAY_NAMES[locale][weekdayIndex(first)] ?? ""} ${Number(first.slice(8, 10))}` : dayDate(first, locale, false);
}

/** The strikes on `day`, the one-day ones before the long and the open-ended ones. */
export function strikesOnDay(day: string, strikes: Strike[] = STRIKES): Strike[] {
  return strikes.filter((strike) => isOnDay(strike, day)).sort((a, b) => daySpan(a) - daySpan(b));
}

/**
 * A strike as one item of a day's answer: its note for that day when it has
 * one; else its title, with its minimum services in a few words when it is a
 * strike of one or two days (that day's news). A long or open-ended strike is
 * named only: its section has the rest.
 */
export function strikeDayItem(strike: Strike, day: string, locale: Locale): string {
  const note = strikeDayNote(strike, day, locale);
  if (note) return note;
  return daySpan(strike) <= 2 ? `${strike.title[locale]}, ${lowerFirst(strike.minimumServices.msShort[locale])}` : strike.title[locale];
}

export function strikeDayAnswers(locale: Locale, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES, days = 4): StrikeDayAnswer[] {
  const t = COPY[locale];
  return Array.from({ length: days }, (_, index) => {
    const day = addDays(asOf, index);
    const on = strikesOnDay(day, strikes);
    const transport = on.some(isTransportStrike);
    const items = on.map((strike) => strikeDayItem(strike, day, locale)).join("; ");
    const name = dayDate(day, locale);
    const label = index === 0 ? t.dayToday(name) : index === 1 ? t.dayTomorrow(name) : cap(name);
    const text = on.length === 0 ? `${t.dayNoStrike}.` : transport ? t.dayStrike(items) : `${t.dayNoTransport}. ${t.dayYes(items)}`;
    return { day, label, text, transport, strikes: on };
  });
}

/** The day the strike list is read for at render: the render day, never before the list's own as-of day. */
export function liveStrikesAsOf(today: string, asOf: string = STRIKES_AS_OF): string {
  return today > asOf ? today : asOf;
}

/**
 * The one-line answer under "¿Hay huelga mañana en Cataluña?" (28 Nov 2026):
 * the "tomorrow" line of `strikeDayAnswers` read from `today` (the render day
 * in Catalonia), so it names the right day every night without a re-read; the
 * sources' re-read date (STRIKES_VERIFIED) closes it, as in the FAQ. No fact
 * that is not in STRIKES: a strike called after the last re-read is not known
 * here either, which is what the date says.
 */
export function strikeTomorrowLine(locale: Locale, today: string, strikes: Strike[] = STRIKES, verified: string = STRIKES_VERIFIED): string {
  const t = COPY[locale];
  const answer = strikeDayAnswers(locale, today, strikes, 2)[1];
  if (!answer) return "";
  return `**${answer.label}:** ${answer.text} ${t.faqDayChecked(dayDate(verified, locale))}`;
}

/** The hub's search description read from the render day (finished strikes drop out the day after their last day). */
export function liveStrikesDescription(locale: Locale, today: string, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): string {
  return strikesDescription(locale, liveStrikesAsOf(today, asOf), strikes);
}

/** One row per service: the upcoming strikes that touch it, in date order, or "none". */
export function whatRunsRows(locale: Locale, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): string[][] {
  const t = COPY[locale];
  const upcoming = upcomingStrikes(asOf, strikes);
  return SERVICE_KEYS.map((key) => {
    const touching = upcoming.filter((strike) => strike.affects.includes(key));
    return [t.services[key], touching.length > 0 ? touching.map((strike) => `${cap(strikeDays(strike, locale))}: ${strike.title[locale]}`).join("; ") : t.noStrike];
  });
}

/**
 * 28 Nov 2026: the past-strikes table (PAST_STRIKES_ID). Every cell is read from the entry: its days, `short` (what it was and who
 * called it), `affects`, `msShort` and one of its own sources, the first published by a government, an official gazette or the
 * operator when it has one. No fact is added here.
 */
const PAST_TABLE: Record<Locale, { caption: string; headers: readonly string[]; note: string }> = {
  ca: {
    caption: "Vagues anteriors a Catalunya: dies, convocatòria, serveis afectats, serveis mínims i font",
    headers: ["Dies", "Vaga i qui la convocava", "Afectava", "Serveis mínims", "Font"],
    note: "Les dades són les que publicaven les fonts oficials abans de cada vaga. El detall de cada vaga és a sota.",
  },
  es: {
    caption: "Huelgas anteriores en Cataluña: días, convocatoria, servicios afectados, servicios mínimos y fuente",
    headers: ["Días", "Huelga y quién la convocaba", "Afectaba", "Servicios mínimos", "Fuente"],
    note: "Los datos son los que publicaban las fuentes oficiales antes de cada huelga. El detalle de cada huelga está debajo.",
  },
  en: {
    caption: "Past strikes in Catalonia: days, who called them, services affected, minimum services and source",
    headers: ["Days", "Strike and who called it", "Affected", "Minimum services", "Source"],
    note: "The details are those the official sources published before each strike. Each strike's details are below.",
  },
};

/**
 * 3 Dec 2026 (lot 33B, docs/SEO_EXPERIMENTS.md): the hub was 43,000 px tall on a phone (~50 screens), 1.11 pages per
 * session. The archive (past strikes), the legal background and the general questions fold into closed <details>
 * (blocks.ts `foldStart`): every word stays in the HTML and in the FAQ markup; the answer sections stay open.
 */
export const STRIKES_FOLD: Record<Locale, { past: (n: number) => string; reference: string; referenceId: string; faqMore: (n: number) => string }> = {
  ca: {
    past: (n) => (n === 1 ? "La vaga anterior, amb els seus serveis mínims" : `Les ${n} vagues anteriors, amb els serveis mínims de cada una`),
    reference: "Com es fixen els serveis mínims, quan es publiquen i on es consulten",
    referenceId: "com-es-fixen-els-serveis-minims",
    faqMore: (n) => `${n} preguntes més: qui fixa els serveis mínims, quan es publiquen, el metro i les escoles`,
  },
  es: {
    past: (n) => (n === 1 ? "La huelga anterior, con sus servicios mínimos" : `Las ${n} huelgas anteriores, con los servicios mínimos de cada una`),
    reference: "Cómo se fijan los servicios mínimos, cuándo se publican y dónde se consultan",
    referenceId: "como-se-fijan-los-servicios-minimos",
    faqMore: (n) => `${n} preguntas más: quién fija los servicios mínimos, cuándo se publican, el metro y los colegios`,
  },
  en: {
    past: (n) => (n === 1 ? "The past strike, with its minimum services" : `The ${n} past strikes, with the minimum services of each`),
    reference: "How minimum services are set, when they are published and where to check them",
    referenceId: "how-minimum-services-are-set",
    faqMore: (n) => `${n} more questions: who sets minimum services, when they are published, the metro and schools`,
  },
};

const MS_PREFIX = /^(?:Serveis mínims|Servicios mínimos|Minimum services)(?: publicats| publicados| published)?(?: del Ministeri de Transports| del Ministerio de Transportes| from the Ministry of Transport)?:\s*/;

/** Government, official gazette, then the operator: the first of a strike's own sources that is official. */
const OFFICIAL_PUBLISHER = [/^(?:DOGC|BOE|Boletín Oficial|Departament|Ministerio|Ministeri|Generalitat|Govern|Gobierno)/, /^(?:Rodalies de Catalunya|Renfe|OUIGO|TMB|FGC|Aena)/];

export function officialSource<T extends { url: string; publisher?: string | null }>(sources: readonly T[]): T | undefined {
  for (const rule of OFFICIAL_PUBLISHER) {
    const found = sources.find((source) => rule.test(source.publisher ?? ""));
    if (found) return found;
  }
  return sources[0];
}

export function pastStrikeRows(locale: Locale, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): string[][] {
  const t = COPY[locale];
  return pastStrikes(asOf, strikes).map((strike) => {
    const source = officialSource(strike.sources);
    const ms = strike.minimumServices.msShort[locale];
    return [
      cap(strikeDays(strike, locale)),
      cap(strike.short[locale]),
      strike.affects.map((key) => t.services[key]).join("; "),
      cap(MS_PREFIX.test(ms) ? ms.replace(MS_PREFIX, "") : ms),
      source ? link(source.url, source.publisher) : "",
    ];
  });
}

/** The 11 Nov general strike outside Catalonia: city by city in the Spain hub's past-strikes section (the city pages were merged there). */
const ELEVEN_N_ELSEWHERE: Record<Locale, string> = {
  ca: `**Fora de Catalunya:** els serveis mínims que es van fixar l'11 de novembre a cada ciutat són a ${b2link("strikesSpain", "ca", "les vagues anteriors a Espanya")}.`,
  es: `**Fuera de Cataluña:** los servicios mínimos que se fijaron el 11 de noviembre en cada ciudad están en ${b2link("strikesSpain", "es", "las huelgas anteriores en España")}.`,
  en: `**Outside Catalonia:** the minimum services set on 11 November in each city are in ${b2link("strikesSpain", "en", "past strikes in Spain")}.`,
};

export function buildStrikesBody(locale: Locale, asOf: string = STRIKES_AS_OF, strikes: Strike[] = STRIKES): Block[] {
  const t = COPY[locale];
  const upcoming = upcomingStrikes(asOf, strikes);
  const past = pastStrikes(asOf, strikes);
  const checked = dayDate(asOf, locale);
  // 18 Nov 2026: "fonts revisades el …" / "consultat el …" print the day the sources were re-read (STRIKES_VERIFIED), not the as-of day.
  const reviewed = checkedOn(asOf);
  const checkedShort = dateYear(reviewed, locale);
  const items = upcoming.map((strike) => `${strikeDays(strike, locale)}, ${strike.short[locale]}`).join("; ");
  const pending = upcoming.filter((strike) => strike.minimumServices.status === "pending");
  const city = upcoming.filter((strike) => strike.affects.includes("metroBus") || strike.affects.includes("fgcTram"));
  // 20 Nov 2026: a strike called off before its day (STRIKES_CALLED_OFF) is said in the lead until that day has passed.
  const offLines = calledOffStrikes(asOf).map((item) => calledOffLine(item, locale));

  const blocks: Block[] = [];

  if (upcoming.length > 0) {
    const pendingLine = pending.length > 0 ? t.pending(andList(pending.map((strike) => strikeRef(strike, locale)), locale)) : "";
    const now = upcoming.filter((strike) => isOnDay(strike, asOf));
    const next = upcoming.filter((strike) => !isOnDay(strike, asOf));
    // 17 Nov 2026: a day with a note of its own (the 19 Nov rail day: Adif only) is described by it, never by the entry's 17th figures.
    const nowLine =
      now.length > 0
        ? t.leadNow(now.map((strike) => strikeDayNote(strike, asOf, locale) ?? `${strike.title[locale]}, ${strikeDays(strike, locale)}`).join("; "), checked)
        : t.leadNoneNow(checked);
    const nextLine = next.length > 0 ? t.leadNext(next.map((strike) => `${strikeDays(strike, locale)}, ${strike.short[locale]}`).join("; ")) : "";
    const tomorrow = addDays(asOf, 1);
    const onTomorrow = next.filter((strike) => strike.dates.includes(tomorrow));
    const tomorrowLine =
      onTomorrow.length > 0
        ? t.leadTomorrow(
            dayDate(tomorrow, locale, false),
            onTomorrow.map((strike) => strikeDayNote(strike, tomorrow, locale) ?? `${strike.title[locale]}. ${strike.minimumServices.msShort[locale]}`).join("; "),
            dayDate(reviewed, locale),
          )
        : "";
    blocks.push(lead([tomorrowLine, nowLine, nextLine, ...offLines, t.cityTransport(city.map((strike) => strikeName(strike, locale))), pendingLine].filter(Boolean).join(" ")));
    // 25 Nov 2026: the sources the page stands on, with the day they were re-read (strike-citable.ts).
    blocks.push(sourcesCheckedLine(locale, reviewed, "strikes"));
    blocks.push(
      keyFacts(
        t.keyFactsTitle,
        upcoming.map((strike) => ({
          label: cap(strikeDays(strike, locale)),
          value: `${cap(strike.short[locale])}. ${strike.minimumServices.msShort[locale]}.`,
        })),
      ),
    );
  } else {
    blocks.push(lead([t.leadNone(checkedShort), ...offLines].join(" ")));
    blocks.push(sourcesCheckedLine(locale, reviewed, "strikes"));
  }

  // 3 Nov 2026: "En català · En castellano · In English", under the answer.
  // Catalan "vaga" queries land on the Spanish edition (hreflang follows the
  // Google interface language); this line takes the reader to theirs.
  blocks.push(languageLinks());

  // 28 Nov 2026 (audit action 3): "¿Hay huelga mañana en Cataluña?" as the body's
  // first H2 (after the summary's key facts, which must stay in the preamble),
  // answered for the day after the RENDER day by the day-dependent block.
  blocks.push(heading(2, t.tomorrowHeading, t.tomorrowId));
  blocks.push({ type: "strikeTomorrow" } as Block);

  // 1 Nov 2026: the next step for "huelga hoy" readers is the daily page, which
  // answers for today's date from the same strike list. Under the answer, not in
  // the travel list below the fold.
  // 10 Nov 2026: every edition also sends readers from the rest of Spain
  // (about five times Catalonia's strike demand) to the Spain-wide calendar
  // (strikes-spain.ts, three languages), in the same paragraph.
  blocks.push(...paras(`${t.today} ${SPAIN_HUB_LINE[locale]}${strikeDayPagesLine(locale, asOf)}`));
  blocks.push(callout("official", t.dataTitle, t.data));

  // 24 Nov 2026: today and the next three days in plain words, above the service table.
  const dayAnswers = strikeDayAnswers(locale, asOf, strikes);
  const firstDay = dayAnswers[0];
  const lastAnswer = dayAnswers[dayAnswers.length - 1];
  if (firstDay && lastAnswer) {
    blocks.push(heading(2, t.daysHeading(spanStart(firstDay.day, lastAnswer.day, locale), dayDate(lastAnswer.day, locale, false)), "dia-a-dia"));
    blocks.push(...paras(t.daysIntro(dayDate(reviewed, locale))));
    blocks.push(list(...dayAnswers.map((answer) => `**${answer.label}:** ${answer.text}`)));
  }

  if (upcoming.length > 0) {
    blocks.push(heading(2, t.runsHeading, "que-funciona"));
    blocks.push(table(t.runsCaption, [...t.runsHeaders], whatRunsRows(locale, asOf, strikes), t.runsNote(checkedShort)));
  }

  // 4 Nov 2026: a strike with a guide of its own links to it from its card,
  // as the card's last fact (the 11N entry links its page from its facts).
  // 11 Nov 2026: a guide shared by several entries (Renfe) is linked from the one it covers.
  const guideItem = (strike: Strike): string[] => {
    const guide = linkedGuide(strike, asOf, strikes);
    // 28 Nov 2026: a guide merged into this hub (MERGED_INTO) is not linked: its facts are on this page.
    return guide && !isMergedB2(guide) ? [`**${t.guideLabel}:** ${b2link(guide, locale, B2_TITLES[guide][locale])}.`] : [];
  };

  for (const strike of upcoming) {
    const days = strikeDays(strike, locale);
    blocks.push(heading(2, `${cap(days)}: ${strike.title[locale]}`, strike.id));
    // 1 Dec 2026 (plan 4.6): the dated news piece of a big strike, when there is one (strike-news.ts).
    blocks.push(list(...strike.facts[locale], ...guideItem(strike), ...strikeNewsItem(strike.id, "catalonia", locale, asOf)));
    blocks.push(...h3(t.msHeading(strikeRef(strike, locale)), strike.minimumServices.text[locale]));
    if (strike.advice[locale].length > 0) {
      blocks.push(heading(3, t.adviceHeading(strikeWhen(strike, locale))));
      blocks.push(list(...strike.advice[locale]));
    }
  }

  if (past.length > 0) {
    // 28 Nov 2026: a permanent section with an id (the strike pages merged into this hub link it), and one compact row per
    // strike above the details: days, the strike and who called it, what it touched, its minimum services and its source.
    blocks.push(heading(2, t.pastHeading, PAST_STRIKES_ID[locale]));
    blocks.push(...paras(t.pastIntro));
    // 3 Dec 2026 (lot 33B): the table and each strike's details, folded under the visible heading and intro.
    const archive: Block[] = [table(PAST_TABLE[locale].caption, [...PAST_TABLE[locale].headers], pastStrikeRows(locale, asOf, strikes), PAST_TABLE[locale].note)];
    for (const strike of past) {
      const days = strikeDays(strike, locale);
      archive.push(heading(3, `${cap(days)}: ${strike.title[locale]}`, strike.id));
      archive.push(list(...strike.facts[locale], `**${t.msLabel}:** ${strike.minimumServices.text[locale]}`, ...guideItem(strike)));
      // 12 Nov 2026: the city pages stay linked once the strike is past.
      // 28 Nov 2026: they were merged into the Spain hub, whose past-strikes section has them city by city.
      if (strike.id === "vaga-general-2026-11-11") archive.push(...paras(ELEVEN_N_ELSEWHERE[locale]));
    }
    blocks.push(...fold(STRIKES_FOLD[locale].past(past.length), archive));
  }

  // 3 Dec 2026 (lot 33B): the legal background in one fold, listed once in the index; the practical advice stays open.
  blocks.push(
    ...fold(
      STRIKES_FOLD[locale].reference,
      [
        ...h2(t.howHeading, ...t.how),
        ...h3(t.whenHeading, t.when),
        ...h2(t.refHeading, t.ref),
        callout("warning", t.refWarningTitle, t.refWarning),
        ...h2(t.whereHeading),
        table(t.tableCaption, t.tableHeaders, t.tableRows, t.tableNote),
      ],
      STRIKES_FOLD[locale].referenceId,
    ),
  );
  blocks.push(...h2(t.travelHeading));
  blocks.push(list(...t.travel));
  blocks.push(...h2(t.familiesHeading, ...t.families));

  const faqItems = [
    upcoming.length > 0
      ? { question: t.faqTodayQ, answer: strip(t.faqToday(items, checkedShort)) }
      : { question: t.faqTodayQ, answer: strip(t.faqTodayNone(checkedShort)) },
    // 24 Nov 2026: one question per day after the as-of day ("el 25 de noviembre hay huelga", "vaga 27 novembre").
    ...dayAnswers.slice(1).map((answer) => ({
      question: t.faqDayQ(dayDate(answer.day, locale)),
      answer: strip(`${cap(answer.text)} ${t.faqDayChecked(dayDate(reviewed, locale))}`),
    })),
    ...upcoming.map((strike) => ({
      question: t.faqMsQ(strikeWhen(strike, locale)),
      answer: strip(strike.minimumServices.text[locale]),
    })),
  ];
  blocks.push(faq(faqItems));
  // 3 Dec 2026 (lot 33B): the dated questions stay open; the general ones fold (still in the FAQ markup: jsonld.ts reads every faq block).
  blocks.push(...fold(STRIKES_FOLD[locale].faqMore(t.faqStatic.length), [faq([...t.faqStatic])]));
  blocks.push(...paras(verifiedLine(locale, STRIKES_VERIFIED)));
  blocks.push(...b2Related([...RELATED], locale));
  return blocks;
}

/* -------------------------------------------------------------------------- */
/* Article                                                                    */
/* -------------------------------------------------------------------------- */

const FRAMEWORK_SOURCES: B2Source[] = [
  { name: "Constitución Española, artículo 28.2", url: U.constitution, publisher: "BOE" },
  { name: "Real Decreto-ley 17/1977, de 4 de marzo, sobre relaciones de trabajo (artículos 3, 4 y 10)", url: U.rdl17, publisher: "BOE" },
  { name: "Ordre EMT/201/2024, de 25 de setembre (serveis essencials, vaga general del 27 de setembre de 2024)", url: U.emt201, publisher: "DOGC" },
  { name: "Ordre EMT/38/2024, de 5 de març (serveis essencials, vaga general del 8 de març de 2024)", url: U.emt38, publisher: "DOGC" },
  { name: "Decret 120/1995, de 24 de març", url: U.decret120, publisher: "DOGC" },
  { name: "Avisos de servei", url: U.tmb, publisher: "TMB" },
  { name: "Alteracions del servei", url: U.rodaliesStatus, publisher: "Rodalies de Catalunya" },
  { name: "Ferrocarrils de la Generalitat de Catalunya", url: U.fgc, publisher: "FGC" },
  { name: "Infovuelos", url: U.aena, publisher: "Aena" },
  { name: "Resolución de servicios mínimos en Groundforce BCN durante la huelga convocada por CGT (vigente del 1 de octubre al 30 de noviembre de 2026)", url: U.groundforce, publisher: "Ministerio de Transportes y Movilidad Sostenible" },
];

/** Every source the page cites: the framework plus each listed strike's, once. */
export function strikesSources(strikes: Strike[] = STRIKES, asOf: string = STRIKES_AS_OF): B2Source[] {
  const seen = new Set<string>();
  const all: B2Source[] = [];
  for (const source of [...strikes.flatMap((strike) => strike.sources), ...calledOffStrikes(asOf).flatMap((item) => item.sources), ...FRAMEWORK_SOURCES]) {
    if (seen.has(source.url)) continue;
    seen.add(source.url);
    all.push({ name: source.name, url: source.url, publisher: source.publisher });
  }
  return all;
}

export const STRIKES_GUIDE: B2Article = {
  key: "strikes",
  entryKey: "guide-strikes-catalonia-today",
  categoryKey: "public-services",
  sources: strikesSources(),
  // No new photograph: the Rodalies trains of the trains feature, with that
  // feature's exact alt text and caption (media rows are keyed by file, so a
  // different wording here would overwrite the feature's).
  heroKey: TRAINS.heroKey,
  heroAlt: TRAINS.heroAlt,
  heroCaption: TRAINS.heroCaption,
  verifiedAt: STRIKES_VERIFIED,
  publishedAt: "2026-10-27T20:00:00+01:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [
      locale,
      { ...STRIKES_META[locale], seoDescription: strikesDescription(locale), blocks: buildStrikesBody(locale) },
    ]),
  ) as B2Article["editions"],
};
