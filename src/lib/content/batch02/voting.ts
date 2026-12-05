import type { Locale } from "@/lib/i18n/config";
import { hubPath, PAGES_PER_LOCALE } from "@/lib/programmatic/elections/paths";
import { datePath } from "@/lib/programmatic/holidays/paths";
import { joinList } from "@/lib/programmatic/holidays/names";
import { pollsPath } from "@/lib/programmatic/polls/paths";

import type { Block } from "@/lib/content/blocks";
import { phased } from "./election-after";
import { INTERIOR_RESULTS_NOTE } from "./interior-results-note";
import { handinPastCallout } from "./postal-handin";
import { VOTING_AFTER } from "./voting-after";
import { enLead2027, voters2027 } from "./voting-2027";
import {
  b2link,
  b2Related,
  callout,
  faq,
  h2,
  keyFacts,
  languageLinks,
  lead,
  list,
  table,
  verifiedLine,
  type B2Article,
  type B2Source,
} from "./shared";
import { closedOn } from "./shops";

/**
 * How to vote in Catalonia: the 29 November 2026 general election first, the
 * 23 May 2027 municipal elections next.
 *
 * Re-checked on 24 Oct 2026 against: Real Decreto 806/2026 (BOE 6 Oct 2026:
 * campaign 13 Nov 0:00 to 27 Nov 24:00, Cortes meet 23 Dec 10:00, seats per
 * province); the Junta Electoral Central calendar (mesa draw, braille kit,
 * polls ban, general count); the INE's Oficina del Censo Electoral calendar
 * and press note of 9 Oct (electorate per province, 900 343 232, Cl@ve); the
 * OCE request sheets for the postal vote and for voters temporarily abroad;
 * Interior's three notes of 20 Oct 2026 (guide, postal vote, voting from
 * abroad; they name 29neleccionesgenerales.es as the official site); Interior's
 * accessibility FAQ (expired DNI/passport accepted, originals only); JEC
 * Acuerdo 94/2026 (MiDNI/MiDGT suspended); LOREG arts. 29, 32, 35, 39, 42.3.
 *
 * Removed on 24 Oct because no official source states it: the hours of the
 * 900 343 232 line, the braille phone number, the claim that MiDNI is valid
 * (the JEC suspended it on 26 Mar 2026) and the claim that CERA votes posted
 * to a Spanish board are void.
 *
 * 28 Oct 2026 (body only; titles untouched, logged in docs/SEO_EXPERIMENTS.md):
 * a "next elections" answer and a "where do I vote" section near the top, in
 * the words of the queries the page already ranks for. Re-read that day: the
 * INE's guide for 29N (cid=1700: finder with no Cl@ve, voter cards 2-10 Nov,
 * final list of tables and venues online from 19 Nov, census closed 1 Aug,
 * claims 12-19 Oct), the finder itself (province, municipality and first
 * letter of the first surname required; street optional; no authentication),
 * the INE calendar (cid=1702), the JEC calendar, RD 806/2026, Interior's 29N
 * "voto presencial" page, LOREG arts. 2, 32 and 42.3 and the INE's EU-citizen
 * page. Municipal elections are worded as "expected" exactly as in
 * src/lib/programmatic/elections/model.ts (fourth Sunday of May; decree
 * issued 29 Mar and published 30 Mar 2027). JEC Acuerdo 295/2026 (22 Oct):
 * MiDNI stays suspended until Interior confirms a QR reader at every table;
 * the JEC will then lift the suspension for MiDNI only (not MiDGT). Re-check
 * the JEC's sessions and update the ID line when it does.
 *
 * 30 Oct 2026 (top-3 push; titles and descriptions changed, logged in
 * docs/SEO_EXPERIMENTS.md): titles in the words of "cuándo son las próximas
 * elecciones" / "quan són les properes eleccions" / "2026 spain general
 * election how to register / dates"; the INE finder linked in the lead with
 * what it asks for (re-read that day: province, municipality and first-surname
 * initial required, street optional, no ID, Cl@ve or certificate); FAQs for
 * "dónde voto con el DNI" and, in English, the key dates and the polls' hours.
 * Not re-checked that day (sites unreadable from here): the JEC's sessions
 * after 22 Oct (MiDNI line stays dated 28 Oct) and the DOGC order on paid
 * time off to vote (line stays dated 24 Oct).
 *
 * 30 Oct 2026, later (CTR sweep wave 4, English only, logged in
 * docs/SEO_EXPERIMENTS.md): the 7-day queries are "2026 spain general election
 * how to register to vote / dates / how to vote / polling stations", many from
 * foreigners. The EN title gets the date back and the description says
 * plainly that only Spanish citizens vote; the lead's first sentence answers
 * date, hours and who can vote; FAQs for "when", "can foreigners or EU
 * citizens vote", the polling-station finder and CERA. Re-read that day: RD
 * 806/2026 arts. 2, 4 and 5 (BOE); LOREG art. 2.1 ("El derecho de sufragio
 * corresponde a los españoles mayores de edad"); Interior's notes of 20 Oct
 * (guide: "Pueden votar todos los españoles mayores de edad inscritos en el
 * censo electoral", 9:00 to 20:00; postal vote until 19 Nov; CERA post to the
 * consulate by 24 Nov, ballot box 21-26 Nov); the JEC calendar (postal vote
 * requested 6 Oct-19 Nov, handed in by the voter 10-25 Nov; CERA 75.4 21-26 Nov and 75.10
 * 6 Oct-24 Nov; temporarily abroad 6-31 Oct; day of reflection 28 Nov); the
 * INE's 29N page (cid=1700) and EU-citizen page (cid=383). CERA ballot
 * download: the JEC calendar prints "2 a 7 de noviembre" as availability and
 * Interior's note says "hasta el 7 de noviembre", while the INE's page
 * (cid=1030) says "hasta el día 26 de noviembre de 2026"; the INE runs the
 * download, so the line stays, and no new copy repeats the date. VERIFIED
 * stays 28 Oct: the JEC's sessions after 22 Oct (MiDNI) and the DOGC
 * paid-time-off order could not be read that day.
 *
 * 2 Nov 2026: the CERA ballot download, settled. LOREG art. 75.3 (BOE) only
 * sets when the download must open: "no más tarde del quinto día posterior a
 * la proclamación de candidaturas" (proclamation 2 Nov, so by 7 Nov). That is
 * the JEC calendar's "2 a 7 de noviembre", and Interior's own CERA page on
 * 29neleccionesgenerales.es reads it the same way: "Las papeletas
 * descargables estarán disponibles no más tarde del 7 de noviembre". The only
 * closing date anywhere is the INE's (cid=1030): "Este proceso estará
 * disponible hasta el día 26 de noviembre de 2026", the last day of
 * ballot-box voting at consulates (LOREG 75.4). Interior's press note of
 * 20 Oct ("hasta el 7 de noviembre") reads the opening window as a closing
 * date; its own election site does not. The page now says: online by 7 Nov at
 * the latest, until 26 Nov. Same page: the first CERA mailing was "ampliado
 * hasta el 1 de noviembre por Acuerdo JEC 329/2026", so 24 Oct-1 Nov. VERIFIED
 * still stays 28 Oct: the JEC's session list (MiDNI) is still unreadable from
 * here, and the DOGC paid-time-off order was not re-read.
 *
 * 3 Nov 2026 (owner's "right now" push; titles and descriptions changed,
 * logged in docs/SEO_EXPERIMENTS.md). Re-read that day: LOREG art. 72.a
 * (BOE consolidated text: postal-vote request "hasta el décimo día anterior a
 * la votación", so 19 Nov), 73.2-73.3 (papers sent from day 34; vote posted
 * "antes del tercer día previo", so by 25 Nov), 75.3, 75.4 and 75.7 (CERA:
 * downloads no later than five days after proclamation; ballot box days 8 to
 * 3 before, 21-26 Nov; post to the consulate by day 5 before, 24 Nov); the
 * JEC 29N calendar PDF (request 6 Oct-19 Nov, papers 9-22 Nov, voter hands
 * in 10-25 Nov; CERA 21-26 Nov and to 24 Nov); Correos' postal-vote page
 * ("hasta el día 19 de noviembre de 2026"; deposit "hasta el 25 de noviembre
 * de 2026, en los horarios habituales de apertura de las oficinas
 * postales"); Interior's 29N postal-vote page (same dates; new e-mail
 * confirmation of delivery to the table) and CERA page (Acuerdo JEC 329/2026,
 * downloads "no más tarde del 7 de noviembre"); INE cid=1030 (download "hasta
 * el día 26 de noviembre de 2026"), cid=1700 and cid=1702 (cards 2-10 Nov,
 * changes 10-23 Nov, final list from 19 Nov); JEC Acuerdos 94/2026 and
 * 295/2026 and the session lists of 26 and 29 Oct 2026 (no decision lifting
 * the MiDNI suspension); Interior's guide note, updated 3 Nov; the DOGC search
 * API (no 29N voter-leave order in the DOGC up to issue 9786, 3 Nov; the 2023
 * order, EMT/178/2023, was published on 7 Jul 2023, 16 days before the vote,
 * and its tiers were re-read in that PDF); RD 806/2026 arts. 2, 4 and 5.
 *
 * 5 Nov 2026 (body only; titles and descriptions untouched, logged in
 * docs/SEO_EXPERIMENTS.md): the postal vote has its own page now
 * (postal-vote.ts, group `vot-correu`). The "Postal vote" section keeps its
 * heading (Google shows its #voto-por-correo anchor as a sitelink) and says
 * the essentials in one paragraph with a link there; the warning callout near
 * the top and the related rail link there too. Every date in the paragraph
 * was re-read that day for the new page (LOREG 72-73, JEC calendar, Correos,
 * Interior, INE cid=1700); VERIFIED stays 3 Nov because the rest of the page
 * was not re-read.
 *
 * 6 Nov 2026 (two changes, logged in docs/SEO_EXPERIMENTS.md).
 *  1. MiDNI is valid again, all three editions. The JEC's session of 5 Nov
 *     2026, Acuerdo 334/2026 (read on juntaelectoralcentral.es, idacuerdo
 *     155594; Acuerdo 342/2026 repeats it): "Al confirmar el Ministerio del
 *     Interior que las Mesas electorales dispondrán de un dispositivo con
 *     cámara y navegador que tiene incorporado el verificador QR de la web
 *     oficial de MiDNI ... el código QR temporal generado por la aplicación,
 *     el cual deberá abrirse delante de la Mesa, esta Junta acuerda levantar
 *     la suspensión ... para la aplicación "MiDNI", manteniéndose dicha
 *     suspensión en relación con la aplicación MiDGT." Interior's 29N "voto
 *     presencial" page, read the same night, lists "DNI. Válido también
 *     mediante la aplicación MiDNI ... (Acuerdo de la Junta Electoral Central
 *     en su sesión del día 5 de noviembre de 2026)" and "No importa que estos
 *     documentos estén caducados, pero deben ser los originales". This is the
 *     JEC text the 22 Oct note waited for, so the copy moves. Nothing is said
 *     about MiDNI at Correos for the postal vote (Acuerdo 94/2026 also
 *     suspended that use, and 334/2026 does not mention it).
 *  2. Spanish edition only: national scope. The ES title, H1, description and
 *     lead now answer the national questions first ("dónde votar el 29 de
 *     noviembre" 18 impressions at 7.5, "dónde voto el 29 de noviembre" 15 at
 *     8.3, "dónde tengo que votar 2026" 27 at 6.9, "horario votaciones 29
 *     noviembre" 7 at 8.0, "dónde voto dni 2026" 12 at 7.8; GSC, 28 days to
 *     5 Nov), since the rules are the same across Spain (LOREG art. 84.1 9 to
 *     20 h and art. 85.1 DNI, passport or licence with a photo, re-read on the
 *     BOE open-data API; RD 605/1999 art. 13.1 four paid hours). "Cataluña"
 *     stays in the title and "próximas elecciones en Cataluña" in the H1, the
 *     lead, the first section and the FAQ, because 3,388 of the page's 3,783
 *     query impressions in those 28 days were Catalan ("cuándo son las
 *     elecciones en Cataluña", "próximas elecciones cataluña", at 6.0); the
 *     947 town pages keep linking here as "cómo votar en Cataluña". Revert
 *     rule in the log. ca/en titles untouched.
 *
 * 11 Nov 2026 (titles and descriptions in all three editions, logged in
 * docs/SEO_EXPERIMENTS.md, "11 Nov 2026 — 29N election guides"). GSC 29 Oct-
 * 11 Nov: the ES top 30 queries are all "cuándo son las (próximas) elecciones
 * en Cataluña" (889 at 6.7 with 0.3 % CTR, 547, 278...), so the ES title asks
 * that question again and the description answers it (generals 29N, municipal
 * 23 May 2027 expected, no Parlament election called), with "dónde votar"
 * kept; EN "2026 spain general election how to register to vote" 1,243 at 7.0
 * and "... dates" 295 at 9.3, almost no clicks, so "dates" goes into the
 * title. Body: the DOGC voter-leave order for 29N is still not out (DOGC
 * summary API, issues 9787-9792, 4-11 Nov, read 11 Nov: no order on time off
 * to vote); Interior's 29N "voto presencial" page, read 11 Nov, adds that
 * people working away from home should be able to vote by post "y cuenten
 * para ello con permiso de hasta cuatro horas libres para poder
 * solicitarlo"; the JEC session list (read 11 Nov) has nothing after 5 Nov.
 * A link to the official polls page joins the onward links (the candidates
 * guide is linked once already, as its test wants). VERIFIED stays 3 Nov:
 * the rest was not re-read.
 *
 * 13 Nov 2026 (body only; titles frozen to 30 Nov by the 11 Nov entry,
 * logged in docs/SEO_EXPERIMENTS.md, "13 Nov 2026 — 29N results night").
 * The DOGC voter-leave order for 29N is still not out: DOGC summary API
 * (portaldogc.gencat.cat/eadop-rest/api/dogc/summaryDOGC), issues 9792-9794
 * (11-13 Nov) read that day, no order on time off to vote; the "not yet"
 * lines move to 13 Nov. Two FAQ items for the questions the calendar now
 * brings ("es festivo el 29 / el 30 de noviembre", "jornada de reflexión"),
 * from texts read that day on the BOE: RD 806/2026 arts. 2 and 4 (Sunday
 * 29 Nov; campaign 13 Nov 0:00 to 27 Nov 24:00; no holiday declared), LOREG
 * art. 28.1 ("permiso retribuido de jornada completa durante el día de la
 * votación, si es laboral. En todo caso ... reducción de su jornada de
 * trabajo de cinco horas el día inmediatamente posterior") and art. 53 ("No
 * puede difundirse propaganda electoral ni realizarse acto alguno de campaña
 * electoral una vez que ésta haya legalmente terminado"), and the JEC 29N
 * calendar ("Jornada de reflexión 28 de noviembre"; polls ban 24-28 Nov).
 * The 30 Nov local holidays are the holiday family's own date page.
 *
 * 18 Nov 2026 (body only; titles, descriptions and leads untouched inside the
 * 11 and 16 Nov windows, logged in docs/SEO_EXPERIMENTS.md, "18 Nov 2026 —
 * 29N election-day layer"). GSC 5-18 Nov, EN: "2026 spain general election
 * how to register to vote" 1,602 impressions at 5.8 (3 clicks), "how to vote
 * 2026 spain general election" 1,294 at 4.7 (5), "... dates" 203 at 9.8,
 * "... polling stations" 89 at 5.7; the first H2 under the lead was "Next
 * elections in Catalonia", which those searchers did not ask. English now
 * runs registration, where, hours and ID, calendar; ca/es keep "next
 * elections" first (their queries) and move registration up after "where".
 * New in the registration section, all three editions, read that day: INE
 * cid=1700 ("el censo cerrado a 1 de agosto de 2026, que recoge los
 * movimientos comunicados por los Ayuntamientos, Consulados y Registros
 * Civiles hasta el 30 de julio, inclusive"; certificación censal específica
 * "hasta el mismo día de la votación", "un medio de prueba de estar inscrito
 * ... aunque no figure en los ejemplares certificados de las listas"; line
 * 900 343 232 "El día 29 de noviembre ... de 8:00 a 20:00 horas"), LOREG art.
 * 35.3 (the January update adds "con la calificación de menor" residents who
 * turn 18 the following year) and 85.2 (the tables' lists hold "los ciudadanos
 * mayores de edad en la fecha de la votación"), Correos (request "hasta el día
 * 19 de noviembre de 2026", deposit "hasta el 25 de noviembre de 2026"). Not
 * re-read: the DOGC voter-leave order, the JEC session list, the CERA pages,
 * so VERIFIED stays 3 Nov.
 *
 * 20 Nov 2026 (body only; leads, titles and descriptions untouched inside the
 * 11 and 16 Nov windows): postal requests closed on 19 Nov and the Junta
 * Electoral Central moved the hand-in to Thursday 26 Nov, 14:00 at the latest
 * (Acuerdo 418/2026 of 19 Nov: "ampliar el plazo de depósito del voto por
 * correo hasta el 26 de noviembre de 2026 ... y como máximo hasta las 14:00
 * horas"; Correos, Interior and INE cid=1700 say the same, read 20 Nov). The
 * warning box, the postal paragraph, the calendar row, the postal FAQs, the
 * ERTA and CERA lines say so. The leads still say "hasta el 25" (true, and
 * inside the measurement window); fix them after the 26 Nov review if wanted.
 *
 * Also 20 Nov (body only): "cuando son las elecciones en cataluña" 624
 * impressions at 7.3, 0.3 % CTR, "cuando son las elecciones catalanas" 65 at
 * 7.8 (GSC 7-20 Nov): the next-elections table and a new FAQ say when the
 * Parliament's term ends, from the Statute of Autonomy, art. 66 (BOE
 * consolidated text, read 20 Nov: "La legislatura finaliza por expiración del
 * mandato legal al cumplirse los cuatro años de la fecha de las elecciones"):
 * 12 May 2028 after the 12 May 2024 vote, unless brought forward. English
 * "2026 spain general election dates" 157 at 10.0: the calendar H2 says
 * "dates" (ca/es alike).
 *
 * 21 Nov 2026 (body only; titles, descriptions and leads untouched inside the
 * 11, 16 and 20 Nov windows, logged in docs/SEO_EXPERIMENTS.md, "21 Nov 2026 —
 * 29N election-week questions"). The Generalitat's voter-leave order for 29N
 * is out: Ordre EMT/232/2026, de 17 de novembre, DOGC núm. 9799 of 20 Nov 2026
 * (found in the DOGC summary API, PDF read 21 Nov; fact pack
 * research_notes/el-week-29n-2026-11-21.md). Art. 1: "un permís de fins a
 * quatre hores", "retribuït i no recuperable"; none if the overlap with
 * polling hours is "com a màxim, de dues hores", two hours "si és de més de
 * dues hores i de menys de quatre", four "si aquesta coincidència és de quatre
 * o més hores"; pro rata for a shorter day. Art. 2: the employer picks the
 * moment. Art. 3: the employer may ask for "el justificant acreditatiu d'haver
 * votat, expedit per la mesa electoral". Arts. 4-5: mesa members and
 * interventors, the whole of 29 Nov and "les cinc primeres hores de la jornada
 * laboral del dia immediatament posterior", also when the 29th is their rest
 * day. Art. 9: postal-vote leave until 19 Nov (closed). Art. 10: public
 * staff alike. So the "not yet in the DOGC" lines become a section with the
 * order's table ("¿Cuántas horas te dan para ir a votar si trabajas el
 * 29N?"), the FAQ answers it, and the 2023 order leaves the sources. Also read
 * that day on the BOE: RD 605/1999 art. 13.1 ("hasta cuatro horas libres para
 * el ejercicio del derecho del voto, que serán retribuidas") and LOREG art.
 * 85.1 ("documento nacional de identidad, pasaporte o permiso de conducir en
 * que aparezca la fotografía del titular"), quoted in a new FAQ "¿Se puede
 * votar sin DNI?"; Interior's 29N "voto presencial" page ("Pasaporte (con
 * fotografía)", "Permiso (carné) de conducir (con fotografía)", "No importa
 * que estos documentos estén caducados, pero deben ser los originales, no
 * valen fotocopias"). The holiday FAQ adds that shops may open on Sunday 29
 * Nov, except in the towns `closedOn("2026-11-29")` lists (shops.ts, one
 * source), with a link to the shops guide. The election-night link now says
 * it explains blank and null votes and the seat count. VERIFIED stays 3 Nov:
 * the CERA pages and the INE finder (timeout from here) were not re-read.
 *
 * The URL is evergreen on purpose: after 29 November the same page switches
 * its worked example to the municipal elections, whose date is fixed by law
 * (LOREG art. 42.3, fourth Sunday of May). Strictly procedural and
 * non-partisan: no parties, candidates, polls or predictions.
 */

const VERIFIED = "2026-11-03";

/** Interior's note of 26 Nov 2026 on the results website and app (read 28 Nov 2026; see WEEKEND_FACTS). */
export const RESULTS_NOTE = INTERIOR_RESULTS_NOTE;

const SOURCES: B2Source[] = [
  { name: "Elecciones Generales 29 de noviembre de 2026: información para el elector (tarjeta censal, consulta de mesa y local, lista definitiva desde el 19 de noviembre)", url: "https://www.ine.es/dyngs/CEL/index.htm?cid=1700", publisher: "INE — Oficina del Censo Electoral" },
  { name: "Consulta de los datos de inscripción en el censo electoral (con Cl@ve)", url: "https://sede.ine.gob.es/ce-internet1/?lang=es_ES", publisher: "INE — Oficina del Censo Electoral" },
  { name: "Voto presencial (voto en Mesa): dónde se vota, horario e identificación (MiDNI válida; documentos caducados valen si son originales; hasta cuatro horas libres retribuidas, también para pedir el voto por correo si se trabaja lejos; consultado el 11 de noviembre de 2026)", url: "https://29neleccionesgenerales.es/informacion-general/como-votar/voto-presencial", publisher: "Ministerio del Interior" },
  { name: "Acuerdo 334/2026, de 5 de noviembre (levanta la suspensión de MiDNI para identificarse ante la Mesa; MiDGT sigue suspendida)", url: "https://www.juntaelectoralcentral.es/cs/jec/doctrina/acuerdos?anyosesion=2026&idacuerdoinstruccion=155594&idsesion=1120&template=Doctrina%2FJEC_Detalle", publisher: "Junta Electoral Central" },
  { name: "Real Decreto 605/1999, de regulación complementaria de los procesos electorales, artículo 13 (hasta cuatro horas libres retribuidas para votar; consultado el 21 de noviembre de 2026)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1999-8583", publisher: "Boletín Oficial del Estado" },
  { name: "Acuerdo 295/2026, de 22 de octubre (manual de las mesas del 29N y condición para levantar la suspensión de MiDNI)", url: "https://www.juntaelectoralcentral.es/cs/jec/doctrina/acuerdos?anyosesion=2026&idacuerdoinstruccion=154752&idsesion=1117&template=Doctrina%2FJEC_Detalle", publisher: "Junta Electoral Central" },
  { name: "Real Decreto 806/2026, de 5 de octubre, de disolución del Congreso de los Diputados y del Senado y de convocatoria de elecciones", url: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20742", publisher: "Boletín Oficial del Estado" },
  { name: "Calendario electoral, elecciones generales 2026", url: "https://www.juntaelectoralcentral.es/cs/jec/documentos/eg2026_calendario.pdf", publisher: "Junta Electoral Central" },
  { name: "Calendario Elecciones a Cortes Generales de 2026", url: "https://www.ine.es/dyngs/CEL/index.htm?cid=1702", publisher: "INE — Oficina del Censo Electoral" },
  { name: "Elecciones generales de 29 de noviembre de 2026: electores (nota de prensa de 9 de octubre)", url: "https://www.ine.es/dyngs/Prensa/es/EG2026.htm", publisher: "INE" },
  { name: "Consulta de mesa y local electoral", url: "https://sede.ine.gob.es/ce-mesas/?lang=es_ES", publisher: "INE — Oficina del Censo Electoral" },
  { name: "29N: guía básica sobre las elecciones generales y el proceso electoral (20.10.2026)", url: "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/interior/Paginas/guia-dudas-elecciones-generales-29n.aspx", publisher: "Ministerio del Interior" },
  { name: "¿Cómo solicitar el voto por correo en las elecciones generales del 29 de noviembre? (20.10.2026)", url: "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/interior/Paginas/voto-por-correo-elecciones-generales-29n.aspx", publisher: "Ministerio del Interior" },
  { name: "Voto si resides en el extranjero en las elecciones generales del 29 de noviembre (20.10.2026)", url: "https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/interior/Paginas/voto-extranjero-elecciones-generales-29n.aspx", publisher: "Ministerio del Interior" },
  { name: "Accesibilidad y procesos electorales", url: "https://infoelectoral.interior.gob.es/es/proceso-electoral/accesibilidad-y-procesos-electorales/", publisher: "Ministerio del Interior" },
  { name: "Acuerdo 94/2026, de 26 de marzo (suspensión de MiDNI y MiDGT para identificarse al votar)", url: "https://www.juntaelectoralcentral.es/cs/jec/doctrina/acuerdos?anyosesion=2026&idacuerdoinstruccion=148656&idsesion=1107&template=Doctrina%2FJEC_Detalle", publisher: "Junta Electoral Central" },
  { name: "Voto por correo: solicitud hasta el 19 de noviembre de 2026; depósito hasta el 26 de noviembre a las 14:00 h (consultado el 20 de noviembre de 2026)", url: "https://www.correos.es/es/es/particulares/para-el-ciudadano/voto-por-correo", publisher: "Correos" },
  { name: "Acuerdo 418/2026, de 19 de noviembre: plazo de depósito del voto por correo ampliado hasta el 26 de noviembre de 2026, como máximo hasta las 14:00 horas", url: "https://www.juntaelectoralcentral.es/cs/jec/doctrina/acuerdos?anyosesion=2026&idacuerdoinstruccion=156427&idsesion=1122&template=Doctrina/JEC_Detalle", publisher: "Junta Electoral Central" },
  { name: "Ley Orgánica 5/1985, del Régimen Electoral General", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672", publisher: "Boletín Oficial del Estado" },
  { name: "Estatuto de Autonomía de Cataluña (LO 6/2006), artículos 56.1 y 66: el Parlamento se elige para cuatro años y la legislatura «finaliza por expiración del mandato legal al cumplirse los cuatro años de la fecha de las elecciones» (consultado el 20 de noviembre de 2026)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-13087", publisher: "Boletín Oficial del Estado" },
  { name: "Descarga de papeletas por los electores residentes en el extranjero (CERA): disponible hasta el 26 de noviembre", url: "https://www.ine.es/dyngs/CEL/index.htm?cid=1030", publisher: "INE — Oficina del Censo Electoral" },
  { name: "Voto de las personas que residen permanentemente en el extranjero (CERA): papeletas descargables disponibles no más tarde del 7 de noviembre; primer envío ampliado hasta el 1 de noviembre (Acuerdo JEC 329/2026)", url: "https://29neleccionesgenerales.es/informacion-general/como-votar/voto-de-las-personas-que-residen-permanentemente-en-el-extranjero-voto-cera/", publisher: "Ministerio del Interior" },
  { name: "Ciudadanos de la UE: elecciones municipales de 23 de mayo de 2027", url: "https://www.ine.es/dyngs/CEL/index.htm?cid=383", publisher: "INE — Oficina del Censo Electoral" },
  { name: "Voto por correo desde España, elecciones del 29 de noviembre (solicitud hasta el 19 de noviembre; entrega ampliada hasta el 26 por el Acuerdo JEC 418/2026; confirmación por correo electrónico; consultado el 20 de noviembre de 2026)", url: "https://29neleccionesgenerales.es/informacion-general/como-votar/voto-por-correo-desde-espana/", publisher: "Ministerio del Interior" },
  { name: "Acuerdos de la Junta Electoral Central por sesiones (última sesión publicada, 5 de noviembre de 2026; consultado el 11 de noviembre de 2026)", url: "https://www.juntaelectoralcentral.es/cs/jec/doctrina/acuerdos", publisher: "Junta Electoral Central" },
  { name: "Una web y una app facilitarán el seguimiento en tiempo real de los resultados electorales del 29N (nota de 26 de noviembre de 2026: primeros resultados desde las 21 horas, tras el cierre en Canarias; avances de participación de las 14:00 y las 18:00; consultada el 28 de noviembre de 2026)", url: RESULTS_NOTE, publisher: "Ministerio del Interior" },
  { name: "Ordre EMT/232/2026, de 17 de novembre, per la qual s'estableixen les instruccions necessàries per a la participació de les persones treballadores en les eleccions al Congrés dels Diputats i al Senat del dia 29 de novembre de 2026 (DOGC núm. 9799, 20 de novembre de 2026; consultada el 21 de novembre de 2026)", url: "https://portaldogc.gencat.cat/utilsEADOP/PDF/9799/2181015.pdf", publisher: "DOGC" },
];

const URL = {
  mesas: "https://sede.ine.gob.es/ce-mesas/?lang=es_ES",
  correos: "https://www.correos.es/es/es/particulares/para-el-ciudadano/voto-por-correo",
  tracking: "https://sede.ine.gob.es/ce-votoxcorreo/?lang=es_ES",
  eu: "https://sede.ine.gob.es/tramite/manifestacion_voluntad_voto/",
  site29n: "https://29neleccionesgenerales.es/",
  inscription: "https://sede.ine.gob.es/ce-internet1/?lang=es_ES",
  loreg: "https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672",
  midni: "https://www.juntaelectoralcentral.es/cs/jec/doctrina/acuerdos?anyosesion=2026&idacuerdoinstruccion=155594&idsesion=1120&template=Doctrina%2FJEC_Detalle",
  /** 21 Nov 2026: the Generalitat's voter-leave order for 29N (DOGC 9799), RD 605/1999 art. 13 and LOREG art. 85 on the BOE. */
  leave: "https://portaldogc.gencat.cat/utilsEADOP/PDF/9799/2181015.pdf",
  rd605: "https://www.boe.es/buscar/act.php?id=BOE-A-1999-8583#a13",
  loreg85: "https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672#aochentaycinco",
};

/** Towns where shops may not open on Sunday 29 Nov (shops.ts, Resolució EMT/4342/2025). */
const SHOPS_CLOSED_29 = closedOn("2026-11-29");
const SHOPS_EXCEPT: Record<Locale, string> = {
  ca: SHOPS_CLOSED_29.length ? `, excepte a ${joinList(SHOPS_CLOSED_29, "ca")}` : "",
  es: SHOPS_CLOSED_29.length ? `, salvo en ${joinList(SHOPS_CLOSED_29, "es")}` : "",
  en: SHOPS_CLOSED_29.length ? `, except in ${joinList(SHOPS_CLOSED_29, "en")}` : "",
};
const a = (label: string, url: string) => `[${label}](${url})`;

const META: Record<Locale, { path: string; title: string; seoTitle: string; seoDescription: string; excerpt: string }> = {
  ca: {
    path: "guies/com-votar-eleccions-catalunya",
    title: "Quan són les properes eleccions a Catalunya i com votar el 29 de novembre (on, horari, vot per correu)",
    seoTitle: "Quan són les properes eleccions a Catalunya? 29N i on votar",
    seoDescription:
      "Les properes són les generals del diumenge 29 de novembre, de 9 a 20 h. Municipals previstes el 23 de maig de 2027; al Parlament no n'hi ha de convocades. On votar.",
    excerpt:
      "Les properes eleccions a Catalunya són les generals del 29 de novembre: on et toca votar, l'horari, el document, el vot per correu i el calendari oficial complet.",
  },
  es: {
    path: "guias/como-votar-elecciones-cataluna",
    title: "Elecciones generales del 29 de noviembre: dónde votar, horario y qué documento llevar (y próximas elecciones en Cataluña)",
    seoTitle: "¿Cuándo son las elecciones en Cataluña? Generales 29N y próximas",
    seoDescription:
      "Las próximas son las generales del domingo 29 de noviembre, de 9 a 20 h. Municipales previstas el 23 de mayo de 2027; al Parlament no hay convocadas. Dónde votar.",
    excerpt:
      "Elecciones generales del 29 de noviembre en toda España: dónde te toca votar, el horario, el documento (también MiDNI), el voto por correo y el calendario oficial, y cuáles son las próximas elecciones en Cataluña.",
  },
  en: {
    path: "guides/how-to-vote-catalonia",
    // 5 Dec 2026, owner's exception to the 28-day rule (docs/SEO_EXPERIMENTS.md, "2026-12-05 — Owner exception:
    // how-to-vote EN"): 7,958 impressions in 7 days at 8.5 and 0.4 % CTR, all on the 29N election that is over.
    // Title, H1, description, excerpt and the after-phase lead now answer for the next vote, the local elections of
    // 23 May 2027, and for who can register (voting-2027.ts; INE cid=383 read 5 Dec 2026). The 29N rules and
    // calendar stay below as the past election. Previous: "How to vote in Spain's 2026 general election on 29
    // November: registration, polling stations and dates" / "2026 Spain general election dates, how to vote and
    // register" / "Sunday 29 Nov, 9:00-20:00. Only Spanish citizens can vote; residents in Spain need not register.
    // Every key date, from voter cards to the 19 Nov postal vote." / "Everything you need to vote in Spain's 29
    // November general election in Catalonia: registration, where you vote, hours, ID, the postal vote and the full
    // official calendar." The description's deadlines stay true as dates; VOTING_2027_REREAD_BY (31 Mar 2027).
    title: "How to vote in Spain's next election, the local elections of 23 May 2027: who can vote and how to register",
    seoTitle: "Spain's next election, 23 May 2027: how to vote and register",
    seoDescription:
      "Local elections Sun 23 May 2027. Spaniards need not register. EU citizens: declare by 30 Dec 2026; UK, Norway and 11 more: apply 1 Dec-15 Jan.",
    excerpt:
      "Spain's next vote is the local elections of 23 May 2027: who can vote (Spaniards, EU citizens, the UK and 12 more nationalities), how to get onto the roll and by when, and the 29 November 2026 general election.",
  },
};

type T = {
  lead: string;
  nextTitle: string; next: string[];
  nextCaption: string; nextHeaders: string[]; nextRows: string[][]; nextNote: string;
  calTitle: string; calCaption: string; calHeaders: string[]; calRows: string[][]; calNote: string;
  seatsTitle: string; seats: string[];
  registerTitle: string; register: string[];
  whereTitle: string; where: string[];
  postTitle: string; post: string[];
  abroadTitle: string; abroad: string[];
  dayTitle: string; day: string[];
  leaveTitle: string; leave: string; leaveCaption: string; leaveHeaders: string[]; leaveRows: string[][]; leaveNote: string; leaveItems: string[];
  muniTitle: string; muni: string[];
  faq: { question: string; answer: string }[];
  note: string;
  warnTitle: string; warn: string;
};

const COPY: Record<Locale, T> = {
  en: {
    lead: `Spain's general election is on **Sunday 29 November 2026**, polling stations are open from **9:00 to 20:00**, and **only Spanish citizens can vote**: EU citizens and other foreign residents cannot, even if they live in Catalonia. **Spanish citizens do not register to vote:** the electoral roll is built automatically from the municipal register, and the ${a("INE's official finder", URL.mesas)} tells you where you vote from your province, town and the first letter of your first surname, with no ID number or login. Key dates: request a postal vote at Correos **by 19 November** and hand it in by 26 November at 14:00; the voter card with your polling station arrives by post between 2 and 10 November; Spaniards on the overseas roll (CERA) post their vote to the consulate by 24 November or vote there from 21 to 26 November. The election, called by Royal Decree 806/2026 (BOE, 6 October 2026), chooses the Congress of Deputies and the Senate.`,
    nextTitle: "Next elections in Catalonia",
    next: [
      `The next election is the **general election on Sunday 29 November 2026** (Congress and Senate). After that come the **municipal elections, expected on Sunday 23 May 2027**: the electoral law sets them on the fourth Sunday of May, and the decree calling them is issued 55 days before and published in the BOE the next day, on 29 and 30 March 2027 (${a("LOREG, article 42.3", URL.loreg)}). That decree has not been published yet. No election to the Parliament of Catalonia has been called.`,
      `Where do people vote in your town, and how did it vote last time? Each [town's election page, with its polling places and past results](${hubPath("en")}) lists the 29 November polling places and tables from the provincial gazette, plus the 2023 local, 2023 general and 2024 Catalan results, for ${PAGES_PER_LOCALE.en} towns, Catalonia's largest and its main resorts.`,
    ],
    nextCaption: "Upcoming elections in Catalonia",
    nextHeaders: ["Election", "Date", "Status"],
    nextRows: [
      ["General election (Congress and Senate)", "Sunday 29 November 2026", "Called (Royal Decree 806/2026)"],
      ["Municipal elections", "Sunday 23 May 2027 (expected)", "Set by law for the fourth Sunday of May; the decree is due in the BOE on 30 March 2027"],
      ["Parliament of Catalonia", "No date", "Not called; the last one was on 12 May 2024, and the term ends four years after it, on 12 May 2028, unless brought forward (Statute of Autonomy, art. 66)"],
    ],
    nextNote: "On 29 November only the Congress and the Senate are elected: there is no Catalan or local election that day.",
    calTitle: "2026 Spain general election dates: the full calendar",
    calCaption: "The 29 November 2026 general election, step by step",
    calHeaders: ["What", "When (2026)"],
    calRows: [
      ["Election called: Royal Decree 806/2026 in the BOE", "6 October"],
      ["Check the electoral roll and file claims (closed)", "12–19 October"],
      ["Temporarily abroad: request your vote at the consulate", "6–31 October"],
      ["Living abroad (CERA): first mailing of documents", "24 October – 1 November (extended by the JEC)"],
      ["Draw for polling-station members at each town hall", "31 October – 4 November"],
      ["Braille voting kit: request from the Interior Ministry", "by 2 November"],
      ["Voter card with your polling station and table, by post", "2–10 November"],
      ["Postal-vote documents sent out", "9–22 November"],
      ["Election campaign", "13 November (00:00) – 27 November (24:00)"],
      ["Last day to request a postal vote at Correos", "19 November"],
      ["CERA: vote in the ballot box at the consulate", "21–26 November"],
      ["CERA: last day to post your vote to the consulate", "24 November"],
      ["Ban on publishing polls", "24–28 November"],
      ["Last day to hand in your postal vote at Correos", "26 November, 14:00 (extended from the 25th by the Central Electoral Board)"],
      ["Day of reflection", "28 November"],
      ["Polling day", "Sunday 29 November, 9:00–20:00"],
      ["General count by the provincial electoral boards", "4–7 December"],
      ["New Congress and Senate meet", "23 December, 10:00"],
    ],
    calNote: "Sources: Royal Decree 806/2026 (BOE), the Central Electoral Board calendar and the INE's Oficina del Censo Electoral calendar, checked on 3 November 2026.",
    seatsTitle: "What is elected in Catalonia",
    seats: [
      "Catalonia's four provinces elect **48 of the 350 deputies**: Barcelona 32, Girona 6, Tarragona 6 and Lleida 4. Each province also elects four senators.",
      "According to the INE (9 October 2026), **5,926,487 people** can vote in the four Catalan provinces: 5,582,131 living in Spain and 344,356 registered as living abroad.",
    ],
    registerTitle: "Do I need to register to vote in Spain's 2026 general election?",
    register: [
      "**No: Spanish citizens living in Spain are put on the electoral roll automatically, and foreigners, EU citizens included, cannot vote in a general election, so there is nothing to register for.** Being on the electoral roll is compulsory and you do not apply for it: the INE's Oficina del Censo Electoral builds the roll from the municipal register (padró), whose changes town halls send it every month (electoral law, arts. 29, 32 and 35). The roll used on 29 November is the one closed on 1 August 2026, and the window to check it and claim (12 to 19 October) has closed. So there is nothing to sign up for: just check where you vote with the INE's finder.",
      "**Registration deadlines for 29 November, as the law and the INE set them:** the roll closed on 1 August 2026 with the changes town halls had reported up to 30 July, so a move reported later is not on it and you vote where your census card and the INE lookup say; claims against the roll ran from 12 to 19 October; Spaniards temporarily abroad had to register at the consulate and request their vote by 31 October; postal-vote requests at Correos closed on 19 November.",
      "**Turning 18 by 29 November?** You are already on the roll: residents who come of age during the year are added to it in advance, and the list at your table includes everyone who is of age on polling day (electoral law, articles 35.3 and 85.2). **Missing from the list on the day?** Up to polling day the census office's provincial branch can issue a specific census certificate (certificación censal específica), which proves you are on the roll even if your table's list leaves you out; its free line, 900 343 232, is open from 8:00 to 20:00 on Sunday 29 November.",
      "**Who can vote:** only Spanish citizens aged 18 or over who are on the electoral roll (electoral law, article 2). **Foreign residents, EU citizens included, cannot vote in a general election**, so there is no registration a foreign resident can make for 29 November; EU citizens can vote in the municipal elections instead (see below).",
      "**Spaniards living abroad** must be on their consulate's register (Matrícula Consular) to appear on the overseas roll (CERA).",
    ],
    whereTitle: "Where do I vote? Finding your polling station for 29 November",
    where: [
      `**The census office assigns your polling table, and the INE's official finder shows it to you.** The census office (Oficina del Censo Electoral) runs the ${a("polling-station and venue lookup", URL.mesas)}: choose your province and municipality, type the first letter of your first surname and, to narrow it down, your street name and number. It shows your table (mesa) and the building where you vote. No login or digital certificate is needed.`,
      "**Your voter card (tarjeta censal).** Between **2 and 10 November** the census office posts every resident voter a card with their section, table and polling venue. If your table or venue changes afterwards, you are notified between 10 and 23 November.",
      "**The final list.** From **19 November** the INE publishes the final list of tables and venues online, and town halls display it too.",
      `**Still not sure?** With Cl@ve you can see your full entry on the roll on the ${a("INE's website", URL.inscription)}; otherwise ask at your town hall or call the census office's free line, 900 343 232. You can only vote at your own table.`,
      `The Interior Ministry names ${a("29neleccionesgenerales.es", URL.site29n)} as the official website of this election.`,
    ],
    postTitle: "Postal vote",
    post: [
      `If you will be away on polling day or cannot go in person, the postal vote had to be requested at a Correos post office **by Thursday 19 November**, with original ID (never a photocopy) or online on the ${a("Correos website", URL.correos)} with a digital certificate or electronic DNI; that deadline has passed. If you applied, the papers come by registered post between 9 and 22 November, and you hand your vote in at Correos **by Thursday 26 November, 14:00 at the latest** (the Central Electoral Board extended it from the 25th), free. Once your request is accepted, you can no longer vote in person. Step by step, and what to do if the papers have not arrived: ${b2link("postalVote", "en", "the postal vote guide")}.`,
    ],
    dayTitle: "Voting hours and what ID to bring",
    day: [
      "**Voting hours:** 9:00 to 20:00 on Sunday 29 November. If you are inside or at the door at 20:00, you can still vote. You can only vote at your own polling table.",
      `**ID:** your original DNI, passport or driving licence, with a photo (${a("electoral law, article 85", URL.loreg85)}). The DNI and passport are valid even if expired; photocopies and the DNI renewal receipt are not.`,
      `**Digital DNI (MiDNI app):** accepted. On 5 November 2026 the Central Electoral Board lifted the suspension it had ordered on 26 March (Acuerdo 94/2026), once the Interior Ministry confirmed that every polling table will have a device with a camera to check the temporary QR code the app generates, which must be opened in front of the table (${a("Acuerdo 334/2026", URL.midni)}). The DGT's driving-licence app, MiDGT, is still not accepted.`,
      "**Polls and campaign:** no polls may be published from Tuesday 24 to Saturday 28 November. The campaign ends at midnight on Friday 27, and Saturday 28 is the day of reflection.",
      "**Braille voting kit:** for voters who read braille and have a recognised disability of 33% or more or belong to ONCE; request it from the Interior Ministry by Monday 2 November.",
      `**Working that day:** you are entitled to up to four paid hours to vote, pro rata if you work part-time (Royal Decree 605/1999, article 13). In Catalonia the Generalitat has set them for 29 November: from none to four hours, depending on how much your shift overlaps polling hours (${a("Ordre EMT/232/2026", URL.leave)}, DOGC of 20 November); the table is below. The four hours to request a postal vote if you work away from home ended with the request period, on 19 November.`,
    ],
    leaveTitle: "Paid time off to vote on 29 November: how many hours do you get?",
    leave: `**Up to four hours, paid.** If you work on Sunday the 29th, your employer must give you **paid leave that you do not make up** of up to four hours, depending on how much your working hours overlap polling hours, 9:00 to 20:00. Across Spain, ${a("Royal Decree 605/1999, article 13", URL.rd605)} grants "hasta cuatro horas libres para el ejercicio del derecho del voto, que serán retribuidas" (up to four paid hours off to vote). In Catalonia the Generalitat sets the detail for 29 November in ${a("Ordre EMT/232/2026", URL.leave)} (DOGC no. 9799, 20 November 2026):`,
    leaveCaption: "Time off to vote on 29 November in Catalonia, by how much your shift overlaps polling hours (9:00–20:00)",
    leaveHeaders: ["Your shift overlaps polling hours by…", "Paid time off"],
    leaveRows: [
      ["4 hours or more", "**4 hours**"],
      ["More than 2 and less than 4 hours", "**2 hours**"],
      ["2 hours or less", "None"],
      ["Not at all", "None"],
    ],
    leaveNote: "Ordre EMT/232/2026, article 1. If you work a shorter day than usual that day, the leave is reduced pro rata.",
    leaveItems: [
      "**When:** your employer decides when you take the hours, within polling hours (article 2).",
      "**Proof:** your employer may ask to see the certificate that you voted, issued by your polling table (article 3); if they will, ask for it at your table when you vote.",
      "**Public employees:** staff of the Generalitat, town halls and the State administration get the same leave (article 10).",
      `**Polling-station members and party scrutineers:** the whole of the 29th off and the first five hours of their working day on Monday 30 November, even if Sunday is their day off (articles 4 and 5): ${b2link("mesa", "en", "time off and the €75 allowance for polling-station members")}.`,
      "**Outside Catalonia:** the State or the region responsible for labour matters sets the detail (Royal Decree 605/1999, article 13).",
    ],
    abroadTitle: "If you are abroad",
    abroad: [
      "**Only Spanish citizens can vote from abroad**, and only if they are on the electoral roll: Interior's guide says \"Pueden votar todos los españoles mayores de edad inscritos en el censo electoral, tanto residentes en España como residentes en el extranjero\" (read 25 November 2026); foreign nationals cannot vote in this election, wherever they live.",
      "**Temporarily abroad** but living in Spain: register at the consulate as a non-resident and request your vote there **by 31 October** (both can be done at once). The documents are sent from 3 November and, according to the INE, the vote must be posted back by registered mail before 14:00 on 26 November.",
      "**Living abroad (CERA):** no request is needed. The first mailing went out from 24 October to 1 November (the Junta Electoral Central extended it from 30 October) and the ballot papers go out from 4 to 8 November (up to 14 November where candidacies are challenged). Ballots can also be downloaded: online by 7 November at the latest, according to the Interior Ministry, and until 26 November, according to the INE. Post your vote to the consulate by registered mail **by 24 November**, or vote in person at the consulate or polling centre **from 21 to 26 November**.",
      "**CERA voters who are in Spain:** the postal vote could be requested at any Correos office until 19 November.",
    ],
    muniTitle: "Next: municipal elections on 23 May 2027",
    muni: [
      "Local elections are held by law on the fourth Sunday of May, so the next ones are expected on **23 May 2027**. Only Spanish citizens vote in the general election, but **EU citizens** living in Spain can vote in the municipal ones if they are registered on the padró and have declared their wish to vote, **by 30 December 2026** for 2027.",
      `EU citizens can make that declaration online on the ${a("INE's site", URL.eu)}, by post or at the town hall, and it stays valid for future elections. Some non-EU nationals with a reciprocity agreement can also vote, but they must apply each time: for 2027, between 1 December 2026 and 15 January 2027. The countries, the conditions and the forms are in ${b2link("foreignVote", "en", "our guide to the foreign residents' vote in 2027")}.`,
    ],
    faq: [
      { question: "When is the 2026 Spain general election?", answer: "On Sunday 29 November 2026, with polling stations open from 9:00 to 20:00. It was called by Royal Decree 806/2026, published in the BOE on 6 October; the campaign runs from 13 to 27 November, Saturday 28 November is the day of reflection, and the new Congress and Senate meet on 23 December." },
      { question: "How do I vote in the 2026 Spanish general election?", answer: "Go to your polling station on Sunday 29 November between 9:00 and 20:00 with your original DNI, passport or driving licence; the INE's finder and the voter card posted from 2 to 10 November tell you where. Postal-vote requests closed on 19 November; if you applied, hand your vote in at Correos by Thursday 26 November, 14:00. Only Spanish citizens can vote, and those living in Spain do not need to register." },
      { question: "Can foreigners or EU citizens vote in Spain's general election?", answer: "No. Only Spanish citizens aged 18 or over who are on the electoral roll can vote in a general election (electoral law, article 2), whatever a foreign resident's status or length of stay. EU citizens living in Spain can vote in the municipal elections of 23 May 2027 if they are on the padró and declare their wish to vote by 30 December 2026." },
      { question: "Do I need to register to vote in the 2026 Spanish general election?", answer: "Not if you are a Spanish citizen living in Spain: the INE builds the electoral roll from the municipal register. The roll for 29 November closed on 1 August 2026. Spaniards abroad must be on their consulate's register; foreign residents cannot vote in a general election." },
      { question: "How do I find my polling station for the 2026 Spain general election?", answer: "Use the INE's polling-station finder: it shows your table and venue from your province, municipality, the first letter of your first surname and your street, with no login. The voter card that arrives by post between 2 and 10 November says the same, and the INE publishes the final list on 19 November." },
      { question: "What are the next elections in Catalonia?", answer: "The general election on Sunday 29 November 2026 (Congress and Senate). Then the municipal elections, expected on 23 May 2027, the fourth Sunday of May as the electoral law sets; their decree is due on 30 March 2027. No election to the Parliament of Catalonia has been called." },
      { question: "When is the next Catalan parliament election?", answer: "None has been called. The last Catalan election was on 12 May 2024, and the parliament's term ends four years after the vote, on 12 May 2028 (Statute of Autonomy, article 66), unless the President of the Generalitat dissolves it earlier or no president is invested. So the next Catalan election is due by then; the next vote in Catalonia is the general election on 29 November 2026." },
      { question: "What are the key dates of the 2026 Spain general election?", answer: "Voter cards are posted from 2 to 10 November; the campaign runs from 13 November (00:00) to 27 November (24:00); postal votes had to be requested at Correos by 19 November and must be handed in by 26 November, 14:00 at the latest (extended by the Central Electoral Board); Saturday 28 November is the day of reflection; polling day is Sunday 29 November, 9:00 to 20:00; the provincial boards hold the general count from 4 to 7 December, and the new Congress and Senate meet on 23 December." },
      { question: "Do I need my DNI to find my polling station?", answer: "No. The INE's public finder only asks for your province, your municipality and the first letter of your first surname, plus your street if you want to narrow it down; it needs no ID number, Cl@ve or certificate. With Cl@ve you can also see your full entry on the electoral roll on the INE's website." },
      { question: "What time do the polls open and close on 29 November?", answer: "From 9:00 to 20:00 on Sunday 29 November 2026. Anyone inside or at the door at 20:00 can still vote." },
      { question: "Until when can I request a postal vote?", answer: "Until 19 November 2026, in person at Correos with your original ID or online with an electronic DNI or digital certificate; that deadline has passed. If you applied, the vote must be handed in at Correos by Thursday 26 November, 14:00 at the latest (Central Electoral Board, Agreement 418/2026)." },
      { question: "Do I get paid time off work to vote on 29 November?", answer: "Yes, if you work that day: up to four paid hours (Royal Decree 605/1999, article 13). In Catalonia, Ordre EMT/232/2026 (DOGC, 20 November 2026) gives four hours if your shift overlaps polling hours (9:00 to 20:00) by four hours or more, two hours if it overlaps by more than two and less than four, and none if it overlaps by two hours or less; your employer decides when, and may ask for the certificate of having voted that your polling table issues." },
      { question: "How do Spaniards living abroad vote (CERA)?", answer: "Voters on the overseas roll (CERA) do not have to request anything: the census office posts them the documents. They can send their vote to the consulate by registered mail by 24 November, or vote in person at the consulate or polling centre from 21 to 26 November. CERA voters who are in Spain could request a postal vote at Correos until 19 November. Spaniards who live in Spain but are temporarily abroad request their vote at the consulate by 31 October." },
      { question: "What ID do I need? Is the digital DNI on my phone valid?", answer: "Your original DNI, passport or driving licence with a photo; the DNI and passport are valid even if expired. The MiDNI app is accepted too: the Central Electoral Board lifted its suspension on 5 November (Acuerdo 334/2026), because every table will have a reader for its temporary QR code, which you open in front of the table. The MiDGT app is not." },
      { question: "Can I vote without a DNI?", answer: "Yes, with your passport or driving licence, as long as it has your photo: the law accepts those three documents (\"documento nacional de identidad, pasaporte o permiso de conducir en que aparezca la fotografía del titular\", electoral law, article 85.1). They are valid even if expired as long as they are the originals, and the DNI also through the MiDNI app; photocopies are not accepted." },
      { question: "What is Royal Decree 806/2026?", answer: "The decree of 5 October 2026, published in the BOE on 6 October, that dissolved the Congress and the Senate and called the election for 29 November. It sets the campaign from 13 to 27 November and the first sitting of the new chambers on 23 December." },
      { question: "Is 29 November a public holiday? Do I get Monday 30 November off?", answer: `No. 29 November 2026 is a Sunday, and neither the decree calling the election nor Catalonia's 2026 work calendar makes it or Monday 30 November a holiday. If you work on the Sunday, you are entitled to up to four paid hours to vote (Royal Decree 605/1999, article 13). Polling-station members who would work that day get the whole day off with pay and, in every case, five fewer working hours on Monday 30 November (LOREG, article 28). Some towns have 30 November, Saint Andrew's Day, as a local holiday: [where 30 November is a holiday](${datePath("en", "2026-11-30")}). Shops may open on Sunday 29 November, one of the Sundays Catalonia allows${SHOPS_EXCEPT.en}: ${b2link("shops", "en", "which shops open on Sunday 29 November")}.` },
      { question: "What is the day of reflection?", answer: "Saturday 28 November. The campaign ends at midnight on Friday 27 November (Royal Decree 806/2026), and after that no campaign material may be spread and no campaign event held (LOREG, article 53). Polls may not be published from 24 to 28 November." },
    ],
    note: "Electoral deadlines are fixed by law, the Central Electoral Board and the INE; check the official calendar if a date seems to have changed.",
    warnTitle: "Postal vote: hand it in by 26 November, 14:00",
    warn: `Postal-vote requests closed on 19 November. If you applied, hand your vote in at Correos by Thursday 26 November, 14:00 at the latest (the Central Electoral Board extended the deadline from the 25th); you can no longer vote in person. ${b2link("postalVote", "en", "What to do if the papers have not arrived")}.`,
  },
  es: {
    lead: `Las próximas elecciones en Cataluña son las **generales del domingo 29 de noviembre de 2026**, que eligen el Congreso y el Senado en toda España con las mismas reglas en todas partes; las siguientes, las municipales, están previstas para el 23 de mayo de 2027, y no hay elecciones al Parlament convocadas. Las generales las convoca el Real Decreto 806/2026 (BOE del 6 de octubre) y las regula la LOREG. Se vota de **9:00 a 20:00** en la mesa que te indica el ${a("buscador oficial del INE", URL.mesas)}: solo pide la provincia, el municipio y la inicial del primer apellido, sin DNI ni Cl@ve. Lleva el **DNI, el pasaporte o el carné de conducir** originales con foto, aunque estén caducados, o la app **MiDNI**, que la Junta Electoral Central volvió a admitir el 5 de noviembre. Plazos clave: el voto por correo se pide en Correos **hasta el 19 de noviembre** y se entrega hasta el 26 a las 14 h, y la tarjeta censal con tu mesa llega por correo entre el 2 y el 10 de noviembre.`,
    nextTitle: "Próximas elecciones en Cataluña",
    next: [
      `Las próximas son las **elecciones generales del domingo 29 de noviembre de 2026** (Congreso y Senado). Después vienen las **municipales, previstas para el domingo 23 de mayo de 2027**: la ley las fija el cuarto domingo de mayo, y el decreto de convocatoria se expide 55 días antes y se publica al día siguiente en el BOE, el 29 y el 30 de marzo de 2027 (${a("LOREG, artículo 42.3", URL.loreg)}). Ese decreto todavía no se ha publicado. Elecciones al Parlament no hay ninguna convocada.`,
      `¿Dónde se vota en tu municipio y cómo votó la última vez? La [página electoral de tu municipio, con sus colegios electorales y resultados](${hubPath("es")}) recoge los locales y las mesas del 29N según el boletín oficial de la provincia, y las municipales de 2023, las generales de 2023 y el Parlament de 2024, en los ${PAGES_PER_LOCALE.es} municipios de Cataluña.`,
    ],
    nextCaption: "Próximas elecciones en Cataluña",
    nextHeaders: ["Elección", "Fecha", "Situación"],
    nextRows: [
      ["Generales (Congreso y Senado)", "Domingo 29 de noviembre de 2026", "Convocadas (Real Decreto 806/2026)"],
      ["Municipales", "Domingo 23 de mayo de 2027 (previstas)", "La ley las fija el cuarto domingo de mayo; el decreto debe publicarse en el BOE el 30 de marzo de 2027"],
      ["Parlament de Catalunya", "Sin fecha", "No convocadas; las últimas fueron el 12 de mayo de 2024 y la legislatura acaba a los cuatro años, el 12 de mayo de 2028, si no se adelanta (Estatut, art. 66)"],
    ],
    nextNote: "El 29 de noviembre solo se eligen el Congreso y el Senado: ese día no hay elecciones autonómicas ni municipales.",
    calTitle: "Fechas de las elecciones generales del 29 de noviembre: el calendario completo",
    calCaption: "Las elecciones generales del 29 de noviembre de 2026, paso a paso",
    calHeaders: ["Qué", "Cuándo (2026)"],
    calRows: [
      ["Convocatoria: Real Decreto 806/2026 en el BOE", "6 de octubre"],
      ["Consulta del censo y reclamaciones (cerrado)", "12–19 de octubre"],
      ["Temporalmente en el extranjero: solicitud del voto en el consulado", "6–31 de octubre"],
      ["Residentes en el extranjero (CERA): primer envío de documentación", "24 de octubre – 1 de noviembre (ampliado por la JEC)"],
      ["Sorteo de los miembros de mesa en cada ayuntamiento", "31 de octubre – 4 de noviembre"],
      ["Kit de voto accesible en braille: solicitud al Ministerio del Interior", "hasta el 2 de noviembre"],
      ["Tarjeta censal con tu mesa y local, por correo", "2–10 de noviembre"],
      ["Envío de la documentación del voto por correo", "9–22 de noviembre"],
      ["Campaña electoral", "13 de noviembre (0:00) – 27 de noviembre (24:00)"],
      ["Último día para pedir el voto por correo en Correos", "19 de noviembre"],
      ["CERA: voto en urna en el consulado", "21–26 de noviembre"],
      ["CERA: último día para enviar el voto por correo al consulado", "24 de noviembre"],
      ["Prohibición de publicar encuestas", "24–28 de noviembre"],
      ["Último día para entregar el voto por correo en Correos", "26 de noviembre, a las 14 h (ampliado desde el 25 por la Junta Electoral Central)"],
      ["Jornada de reflexión", "28 de noviembre"],
      ["Jornada electoral", "Domingo 29 de noviembre, 9:00–20:00"],
      ["Escrutinio general en las juntas electorales provinciales", "4–7 de diciembre"],
      ["Constitución del nuevo Congreso y Senado", "23 de diciembre, 10:00"],
    ],
    calNote: "Fuentes: Real Decreto 806/2026 (BOE), calendario electoral de la Junta Electoral Central y calendario de la Oficina del Censo Electoral (INE), consultados el 3 de noviembre de 2026.",
    seatsTitle: "Qué se elige en Cataluña",
    seats: [
      "Las cuatro provincias catalanas eligen **48 de los 350 diputados**: Barcelona 32, Girona 6, Tarragona 6 y Lleida 4. Cada provincia elige además cuatro senadores.",
      "Según el INE (9 de octubre de 2026), en las cuatro provincias catalanas pueden votar **5.926.487 personas**: 5.582.131 residentes en España y 344.356 inscritas como residentes en el extranjero.",
    ],
    registerTitle: "¿Tengo que inscribirme para votar?",
    register: [
      "**No: los españoles residentes en España entran en el censo electoral automáticamente, y los extranjeros, también los ciudadanos de la UE, no pueden votar en unas elecciones generales, así que no hay nada que inscribir.** La inscripción en el censo electoral es obligatoria y no se solicita: la forma la Oficina del Censo Electoral del INE a partir del padrón, cuyos cambios le envían los ayuntamientos cada mes (LOREG, arts. 29, 32 y 35). El censo del 29 de noviembre es el cerrado a 1 de agosto de 2026, y el plazo para consultarlo y reclamar (del 12 al 19 de octubre) ya ha terminado.",
      "**Si te has mudado:** el censo recoge los cambios que los ayuntamientos habían comunicado hasta el 30 de julio; un cambio de domicilio comunicado después no está en él, y votas donde dicen la tarjeta censal y la consulta del INE. **Si cumples 18 años hasta el 29 de noviembre**, ya estás en el censo: entran por adelantado los residentes que cumplirán 18 años durante el año, y la lista de la mesa incluye a todos los mayores de edad el día de la votación (LOREG, artículos 35.3 y 85.2).",
      "**Si el día de la votación no apareces en la lista:** hasta ese mismo día la delegación provincial de la Oficina del Censo Electoral puede expedir una certificación censal específica, que acredita que estás en el censo aunque la lista de la mesa no te incluya; su teléfono gratuito, 900 343 232, atiende el domingo 29 de noviembre de 8:00 a 20:00.",
      "**Los españoles residentes en el extranjero** deben estar inscritos en el Registro de Matrícula Consular para figurar en el censo de residentes ausentes (CERA). **Los extranjeros residentes, también los de la UE, no votan** en las elecciones generales.",
    ],
    whereTitle: "¿Dónde voto? Cómo saber tu colegio electoral para el 29 de noviembre",
    where: [
      `**La Oficina del Censo Electoral te asigna la mesa, y el buscador oficial del INE te la muestra.** La Oficina del Censo Electoral tiene la ${a("consulta de mesas y locales electorales", URL.mesas)}: eliges provincia y municipio, escribes la inicial de tu primer apellido y, para afinar, el nombre y el número de tu calle, y te muestra tu mesa y el local (el colegio electoral) donde votas. No hace falta identificarse ni tener Cl@ve.`,
      "**La tarjeta censal.** Entre el **2 y el 10 de noviembre** la Oficina del Censo Electoral envía por correo a cada elector residente una tarjeta con su sección, mesa y local. Si alguno cambia después, te lo notifican entre el 10 y el 23 de noviembre.",
      "**La lista definitiva.** A partir del **19 de noviembre** el INE publica en internet la relación definitiva de mesas y locales, que también se expone en cada ayuntamiento.",
      `**Si aún tienes dudas:** con Cl@ve puedes ver tu inscripción completa en la ${a("sede del INE", URL.inscription)}; si no, pregunta en tu ayuntamiento o llama gratis a la Oficina del Censo Electoral, 900 343 232. Solo puedes votar en tu mesa.`,
      `El Ministerio del Interior señala ${a("29neleccionesgenerales.es", URL.site29n)} como la web oficial de estas elecciones.`,
    ],
    postTitle: "Voto por correo",
    post: [
      `Si no vas a estar el día de la votación o no puedes ir en persona, el voto por correo se pedía en Correos **hasta el jueves 19 de noviembre**, con el documento de identidad original (nunca una fotocopia) o por internet en la ${a("web de Correos", URL.correos)} con certificado digital o DNI electrónico; ese plazo ya ha terminado. Si lo pediste, la documentación llega por correo certificado entre el 9 y el 22 de noviembre, y el voto se entrega en Correos **hasta el jueves 26 de noviembre, como máximo a las 14 h** (la Junta Electoral Central amplió el plazo, que era el 25), gratis. Si tu solicitud se acepta, ya no puedes votar en persona. Paso a paso, y qué hacer si no te ha llegado la documentación: ${b2link("postalVote", "es", "la guía del voto por correo")}.`,
    ],
    dayTitle: "Horario para votar el 29 de noviembre y qué documento llevar (DNI caducado, MiDNI)",
    day: [
      "**Horario:** de 9:00 a 20:00 el domingo 29 de noviembre. Si a las 20:00 estás dentro o en la puerta, aún puedes votar. Solo puedes votar en tu mesa.",
      `**Documento:** DNI, pasaporte o carné de conducir originales, con foto (${a("LOREG, artículo 85", URL.loreg85)}). El DNI y el pasaporte valen aunque estén caducados; no valen fotocopias ni el resguardo de renovación del DNI.`,
      `**DNI del móvil (MiDNI):** vale. El 5 de noviembre de 2026 la Junta Electoral Central levantó la suspensión que había acordado el 26 de marzo (Acuerdo 94/2026), al confirmar el Ministerio del Interior que cada mesa tendrá un dispositivo con cámara para comprobar el código QR temporal que genera la aplicación, que hay que abrir delante de la mesa (${a("Acuerdo 334/2026", URL.midni)}). La app de la DGT, MiDGT, sigue sin valer.`,
      "**Encuestas y campaña:** no se pueden publicar encuestas del martes 24 al sábado 28 de noviembre. La campaña termina a medianoche del viernes 27, y el sábado 28 es la jornada de reflexión.",
      "**Kit de voto en braille:** para quien lee braille y tiene reconocida una discapacidad igual o superior al 33 % o está afiliado a la ONCE; se pide al Ministerio del Interior hasta el lunes 2 de noviembre.",
      `**Si trabajas ese día:** en toda España tienes derecho a hasta cuatro horas retribuidas para votar, proporcionales si haces jornada parcial (Real Decreto 605/1999, artículo 13). En Cataluña la Generalitat ya las ha fijado para el 29N: de ninguna a cuatro horas, según cuánto coincida tu jornada con el horario de votación (${a("Ordre EMT/232/2026", URL.leave)}, DOGC del 20 de noviembre); la tabla, más abajo. El permiso de hasta cuatro horas para pedir el voto por correo si trabajabas lejos de casa terminó con el plazo de solicitud, el 19 de noviembre.`,
    ],
    leaveTitle: "¿Cuántas horas te dan para ir a votar si trabajas el 29N?",
    leave: `**Hasta cuatro horas, pagadas.** Si el domingo 29 trabajas, tu empresa debe darte un permiso **retribuido y no recuperable** de hasta cuatro horas, según cuánto se solape tu horario con el de votación, de 9:00 a 20:00. En toda España lo manda el ${a("Real Decreto 605/1999, artículo 13", URL.rd605)}: «hasta cuatro horas libres para el ejercicio del derecho del voto, que serán retribuidas». En Cataluña, la Generalitat lo concreta para el 29N en la ${a("Ordre EMT/232/2026", URL.leave)} (DOGC núm. 9799, 20 de noviembre de 2026):`,
    leaveCaption: "Permiso para votar el 29 de noviembre en Cataluña, según cuánto coincide tu jornada con el horario de votación (9:00-20:00)",
    leaveHeaders: ["Tu jornada coincide con el horario de votación…", "Permiso retribuido"],
    leaveRows: [
      ["4 horas o más", "**4 horas**"],
      ["Más de 2 y menos de 4 horas", "**2 horas**"],
      ["2 horas o menos", "Ninguno"],
      ["Nada (tu horario no se solapa)", "Ninguno"],
    ],
    leaveNote: "Ordre EMT/232/2026, artículo 1. Si ese día haces una jornada más corta de lo habitual, el permiso se reduce en proporción.",
    leaveItems: [
      "**Cuándo:** el momento lo decide la empresa, dentro del horario de votación (artículo 2).",
      "**Justificante:** la empresa puede pedirte el justificante de haber votado que expide la mesa electoral (artículo 3); si te lo va a pedir, pídelo en tu mesa cuando votes.",
      "**Trabajadores públicos:** el personal de la Generalitat, de los ayuntamientos y de la Administración del Estado tiene los mismos permisos (artículo 10).",
      `**Miembros de mesa e interventores:** jornada completa el 29 y las cinco primeras horas de su jornada del lunes 30 de noviembre, aunque el domingo libren (artículos 4 y 5): ${b2link("mesa", "es", "permisos y dieta de 75 € de los miembros de mesa")}.`,
      "**Fuera de Cataluña:** el Estado o la comunidad autónoma con competencias laborales fija el detalle (Real Decreto 605/1999, artículo 13).",
    ],
    abroadTitle: "Si estás en el extranjero",
    abroad: [
      "**Desde el extranjero solo votan los españoles inscritos en el censo electoral**: la guía de Interior dice «Pueden votar todos los españoles mayores de edad inscritos en el censo electoral, tanto residentes en España como residentes en el extranjero» (leído el 25 de noviembre de 2026); un extranjero no puede votar en estas elecciones, viva donde viva.",
      "**Temporalmente en el extranjero** pero residente en España: inscríbete en el consulado como no residente y pide allí el voto **hasta el 31 de octubre** (se puede hacer todo en el mismo acto). La documentación se envía a partir del 3 de noviembre y, según el INE, el voto se remite por correo certificado antes de las 14 h del 26 de noviembre.",
      "**Residentes en el extranjero (CERA):** no hay que pedir nada. El primer envío salió del 24 de octubre al 1 de noviembre (la Junta Electoral Central lo amplió desde el 30 de octubre) y las papeletas salen del 4 al 8 de noviembre (hasta el 14 si se recurren candidaturas). También se pueden descargar: estarán en línea el 7 de noviembre como muy tarde, según el Ministerio del Interior, y hasta el 26 de noviembre, según el INE. Envía el voto al consulado por correo certificado **hasta el 24 de noviembre** o vota en persona en el consulado o centro habilitado **del 21 al 26 de noviembre**.",
      "**Residentes en el extranjero que están en España:** podían pedir el voto por correo en cualquier oficina de Correos hasta el 19 de noviembre.",
    ],
    muniTitle: "Después: municipales del 23 de mayo de 2027",
    muni: [
      "Por ley, las elecciones locales se celebran el cuarto domingo de mayo, así que las próximas están previstas para el **23 de mayo de 2027**. En las generales solo votan los ciudadanos españoles, pero los **ciudadanos de la UE** residentes en España pueden votar en las municipales si están empadronados y han manifestado su voluntad de votar, **hasta el 30 de diciembre de 2026** para 2027.",
      `Los ciudadanos de la UE pueden hacer esa declaración en línea en la ${a("sede del INE", URL.eu)}, por correo o en el ayuntamiento, y sirve para las elecciones siguientes. Algunos nacionales de fuera de la UE con convenio de reciprocidad también pueden votar, pero lo deben solicitar cada vez: para 2027, entre el 1 de diciembre de 2026 y el 15 de enero de 2027. Los países, las condiciones y los impresos están en ${b2link("foreignVote", "es", "la guía del voto de los extranjeros en las municipales de 2027")}.`,
    ],
    faq: [
      { question: "¿Cuándo son las próximas elecciones en Cataluña?", answer: "Las generales, el domingo 29 de noviembre de 2026 (Congreso y Senado). Después, las municipales, previstas para el 23 de mayo de 2027: la ley las fija el cuarto domingo de mayo y su decreto debe publicarse el 30 de marzo de 2027. Elecciones al Parlament no hay convocadas." },
      { question: "¿Cuándo son las próximas elecciones catalanas al Parlament?", answer: "No hay ninguna convocada. Las últimas fueron el 12 de mayo de 2024, y la legislatura termina al cumplirse cuatro años de las elecciones, el 12 de mayo de 2028 (Estatut d'Autonomia, artículo 66), salvo que el president de la Generalitat disuelva antes el Parlament o no haya investidura. Las próximas elecciones en Cataluña son las generales del domingo 29 de noviembre de 2026." },
      { question: "¿Dónde tengo que ir a votar el 29 de noviembre?", answer: "A tu mesa, en el local electoral que te indica la consulta de mesas y locales del INE con tu provincia, municipio, la inicial de tu primer apellido y tu calle, sin identificarte. Lo mismo dice la tarjeta censal que llega por correo entre el 2 y el 10 de noviembre, y el 19 de noviembre el INE publica la lista definitiva." },
      { question: "¿Puedo saber dónde voto con el DNI?", answer: "No hace falta el DNI: el buscador público del INE solo pide la provincia, el municipio y la inicial del primer apellido, y si quieres afinar, la calle; no pide número de documento, Cl@ve ni certificado. Con Cl@ve también puedes ver tu inscripción completa en el censo en la sede del INE." },
      { question: "¿Qué horario hay para votar el domingo 29 de noviembre?", answer: "De 9:00 a 20:00. Quien está dentro o en la puerta a las 20:00 todavía puede votar." },
      { question: "¿Hasta cuándo se puede pedir el voto por correo?", answer: "Hasta el 19 de noviembre de 2026, en persona en Correos con el documento original o por internet con DNI electrónico o certificado digital; ese plazo ya ha terminado. Quien lo pidió entrega el voto en Correos hasta el jueves 26 de noviembre, como máximo a las 14 h (Junta Electoral Central, Acuerdo 418/2026)." },
      { question: "¿Tengo horas libres en el trabajo para ir a votar el 29 de noviembre?", answer: "Sí, si trabajas ese día: hasta cuatro horas retribuidas (Real Decreto 605/1999, artículo 13). En Cataluña, la Ordre EMT/232/2026 (DOGC del 20 de noviembre de 2026) da cuatro horas si tu jornada coincide cuatro o más con el horario de votación (de 9:00 a 20:00), dos horas si coincide más de dos y menos de cuatro, y ninguna si coincide dos horas o menos; la empresa decide en qué momento y puede pedirte el justificante de voto que expide la mesa." },
      { question: "¿Qué documento necesito para votar? ¿Vale el DNI del móvil?", answer: "DNI, pasaporte o carné de conducir originales con foto; el DNI y el pasaporte valen caducados. La app MiDNI también vale: la Junta Electoral Central levantó su suspensión el 5 de noviembre (Acuerdo 334/2026), porque cada mesa tendrá un lector de su código QR temporal, que se abre delante de la mesa. La app MiDGT no vale." },
      { question: "¿Se puede votar con el DNI caducado?", answer: "Sí. Según el Ministerio del Interior, el DNI, el pasaporte y el carné de conducir valen aunque estén caducados, siempre que sean los originales con foto: no valen fotocopias." },
      { question: "¿Se puede votar sin DNI?", answer: "Sí, con el pasaporte o el carné de conducir, siempre que lleven tu foto: la ley admite esos tres documentos («documento nacional de identidad, pasaporte o permiso de conducir en que aparezca la fotografía del titular», LOREG, artículo 85.1). Valen caducados si son los originales, y el DNI también en la app MiDNI; no valen fotocopias." },
      { question: "¿Tengo que inscribirme para votar?", answer: "No, si eres español y vives en España: el INE forma el censo a partir del padrón. El censo del 29 de noviembre se cerró el 1 de agosto de 2026." },
      { question: "¿Qué es el Real Decreto 806/2026?", answer: "El decreto de 5 de octubre de 2026, publicado en el BOE el 6 de octubre, que disuelve el Congreso y el Senado y convoca elecciones para el 29 de noviembre. Fija la campaña del 13 al 27 de noviembre y la constitución de las nuevas Cortes el 23 de diciembre." },
      { question: "¿Pueden votar los extranjeros en Cataluña?", answer: "En las generales, no. Los ciudadanos de la UE pueden votar en las municipales del 23 de mayo de 2027 si manifiestan su voluntad de votar hasta el 30 de diciembre de 2026." },
      { question: "¿El 29 de noviembre es festivo? ¿Y el lunes 30?", answer: `No. El 29 de noviembre de 2026 es domingo, y ni el decreto de convocatoria ni el calendario laboral de Cataluña de 2026 hacen festivo ese día ni el lunes 30. Si trabajas el domingo, tienes derecho a hasta cuatro horas retribuidas para votar (Real Decreto 605/1999, artículo 13). Los miembros de mesa que trabajarían ese día tienen permiso retribuido de jornada completa y, en todos los casos, cinco horas menos de trabajo el lunes 30 de noviembre (LOREG, artículo 28). En algunos municipios el 30 de noviembre, San Andrés, es fiesta local: [dónde es festivo el 30 de noviembre](${datePath("es", "2026-11-30")}). Las tiendas pueden abrir el domingo 29, uno de los domingos de apertura autorizada en Cataluña${SHOPS_EXCEPT.es}: ${b2link("shops", "es", "qué tiendas abren el domingo 29 de noviembre")}.` },
      { question: "¿Qué es la jornada de reflexión?", answer: "El sábado 28 de noviembre. La campaña termina a las 24:00 del viernes 27 (Real Decreto 806/2026) y a partir de entonces no se puede difundir propaganda electoral ni hacer actos de campaña (LOREG, artículo 53). Las encuestas no se pueden publicar del 24 al 28 de noviembre." },
    ],
    note: "Los plazos electorales los fijan la ley, la Junta Electoral Central y el INE: consulta el calendario oficial si una fecha parece haber cambiado.",
    warnTitle: "Voto por correo: entrégalo hasta el 26 de noviembre, a las 14 h",
    warn: `El plazo para pedir el voto por correo terminó el 19 de noviembre. Si lo pediste, entrégalo en Correos hasta el jueves 26 de noviembre, como máximo a las 14 h (la Junta Electoral Central amplió el plazo, que era el 25); ya no puedes votar en persona. ${b2link("postalVote", "es", "Qué hacer si no te ha llegado la documentación")}.`,
  },
  ca: {
    lead: `Les properes eleccions a Catalunya són les **generals del diumenge 29 de novembre de 2026**, per escollir el Congrés i el Senat, convocades pel Reial decret 806/2026 (BOE del 6 d'octubre); les següents, les municipals, estan previstes per al 23 de maig de 2027. Es vota de **9:00 a 20:00** a la mesa que t'indica el ${a("cercador oficial de l'INE", URL.mesas)}: només demana la província, el municipi i la inicial del primer cognom, sense DNI ni Cl@ve. Terminis clau: el vot per correu es demana a Correus **fins al 19 de novembre** i es lliura fins al 26 a les 14 h, i la targeta censal amb la teva mesa arriba per correu entre el 2 i el 10 de novembre.`,
    nextTitle: "Properes eleccions a Catalunya",
    next: [
      `Les properes són les **eleccions generals del diumenge 29 de novembre de 2026** (Congrés i Senat). Després vénen les **municipals, previstes per al diumenge 23 de maig de 2027**: la llei les fixa el quart diumenge de maig, i el decret de convocatòria s'expedeix 55 dies abans i es publica l'endemà al BOE, el 29 i el 30 de març de 2027 (${a("LOREG, article 42.3", URL.loreg)}). Aquest decret encara no s'ha publicat. Eleccions al Parlament no n'hi ha cap de convocada.`,
      `On es vota al teu municipi i com va votar l'última vegada? La [pàgina electoral del teu municipi, amb els col·legis electorals i els resultats](${hubPath("ca")}) recull els locals i les meses del 29N segons el butlletí oficial de la província, i les municipals del 2023, les generals del 2023 i el Parlament del 2024, als ${PAGES_PER_LOCALE.ca} municipis de Catalunya.`,
    ],
    nextCaption: "Properes eleccions a Catalunya",
    nextHeaders: ["Elecció", "Data", "Situació"],
    nextRows: [
      ["Generals (Congrés i Senat)", "Diumenge 29 de novembre de 2026", "Convocades (Reial decret 806/2026)"],
      ["Municipals", "Diumenge 23 de maig de 2027 (previstes)", "La llei les fixa el quart diumenge de maig; el decret s'ha de publicar al BOE el 30 de març de 2027"],
      ["Parlament de Catalunya", "Sense data", "No convocades; les últimes van ser el 12 de maig de 2024 i la legislatura acaba als quatre anys, el 12 de maig de 2028, si no s'avança (Estatut, art. 66)"],
    ],
    nextNote: "El 29 de novembre només s'escullen el Congrés i el Senat: aquell dia no hi ha eleccions al Parlament ni municipals.",
    calTitle: "Dates de les eleccions generals del 29 de novembre: el calendari complet",
    calCaption: "Les eleccions generals del 29 de novembre de 2026, pas a pas",
    calHeaders: ["Què", "Quan (2026)"],
    calRows: [
      ["Convocatòria: Reial decret 806/2026 al BOE", "6 d'octubre"],
      ["Consulta del cens i reclamacions (tancat)", "12–19 d'octubre"],
      ["Temporalment a l'estranger: sol·licitud del vot al consolat", "6–31 d'octubre"],
      ["Residents a l'estranger (CERA): primer enviament de documentació", "24 d'octubre – 1 de novembre (ampliat per la JEC)"],
      ["Sorteig dels membres de mesa a cada ajuntament", "31 d'octubre – 4 de novembre"],
      ["Kit de vot accessible en braille: sol·licitud al Ministeri de l'Interior", "fins al 2 de novembre"],
      ["Targeta censal amb la teva mesa i local, per correu", "2–10 de novembre"],
      ["Enviament de la documentació del vot per correu", "9–22 de novembre"],
      ["Campanya electoral", "13 de novembre (0:00) – 27 de novembre (24:00)"],
      ["Últim dia per demanar el vot per correu a Correus", "19 de novembre"],
      ["CERA: vot a l'urna al consolat", "21–26 de novembre"],
      ["CERA: últim dia per enviar el vot per correu al consolat", "24 de novembre"],
      ["Prohibició de publicar enquestes", "24–28 de novembre"],
      ["Últim dia per lliurar el vot per correu a Correus", "26 de novembre, a les 14 h (ampliat des del 25 per la Junta Electoral Central)"],
      ["Jornada de reflexió", "28 de novembre"],
      ["Jornada electoral", "Diumenge 29 de novembre, 9:00–20:00"],
      ["Escrutini general a les juntes electorals provincials", "4–7 de desembre"],
      ["Constitució del nou Congrés i Senat", "23 de desembre, 10:00"],
    ],
    calNote: "Fonts: Reial decret 806/2026 (BOE), calendari electoral de la Junta Electoral Central i calendari de l'Oficina del Cens Electoral (INE), consultats el 3 de novembre de 2026.",
    seatsTitle: "Què s'escull a Catalunya",
    seats: [
      "Les quatre províncies catalanes escullen **48 dels 350 diputats**: Barcelona 32, Girona 6, Tarragona 6 i Lleida 4. Cada província escull a més quatre senadors.",
      "Segons l'INE (9 d'octubre de 2026), a les quatre províncies catalanes poden votar **5.926.487 persones**: 5.582.131 residents a Espanya i 344.356 inscrites com a residents a l'estranger.",
    ],
    registerTitle: "M'he d'inscriure per votar?",
    register: [
      "**No: els espanyols residents a Espanya entren al cens electoral automàticament, i els estrangers, també els ciutadans de la UE, no poden votar en unes eleccions generals, així que no hi ha res a inscriure.** La inscripció al cens electoral és obligatòria i no es demana: la fa l'Oficina del Cens Electoral de l'INE a partir del padró, els canvis del qual li envien els ajuntaments cada mes (LOREG, arts. 29, 32 i 35). El cens del 29 de novembre és el tancat a 1 d'agost de 2026, i el termini per consultar-lo i reclamar (del 12 al 19 d'octubre) ja s'ha acabat.",
      "**Si t'has mudat:** el cens recull els canvis que els ajuntaments havien comunicat fins al 30 de juliol; un canvi de domicili comunicat després no hi és, i votes on diuen la targeta censal i la consulta de l'INE. **Si fas 18 anys fins al 29 de novembre**, ja ets al cens: hi entren per endavant els residents que faran 18 anys durant l'any, i la llista de la mesa inclou tothom que és major d'edat el dia de la votació (LOREG, articles 35.3 i 85.2).",
      "**Si el dia de la votació no surts a la llista:** fins aquell mateix dia la delegació provincial de l'Oficina del Cens Electoral pot expedir una certificació censal específica, que acredita que ets al cens encara que la llista de la mesa no t'hi inclogui; el seu telèfon gratuït, 900 343 232, atén el diumenge 29 de novembre de 8:00 a 20:00.",
      "**Els espanyols residents a l'estranger** han d'estar inscrits al Registre de Matrícula Consular per figurar al cens de residents absents (CERA). **Els estrangers residents, també els de la UE, no voten** a les eleccions generals.",
    ],
    whereTitle: "On voto? Com saber el teu col·legi electoral per al 29 de novembre",
    where: [
      `**L'Oficina del Cens Electoral t'assigna la mesa, i el cercador oficial de l'INE te la mostra.** L'Oficina del Cens Electoral té la ${a("consulta de meses i locals electorals", URL.mesas)}: tries província i municipi, escrius la inicial del primer cognom i, per afinar, el nom i el número del carrer, i et mostra la mesa i el local (el col·legi electoral) on votes. No cal identificar-se ni tenir Cl@ve.`,
      "**La targeta censal.** Entre el **2 i el 10 de novembre** l'Oficina del Cens Electoral envia per correu a cada elector resident una targeta amb la secció, la mesa i el local. Si algun canvia després, t'ho notifiquen entre el 10 i el 23 de novembre.",
      "**La llista definitiva.** A partir del **19 de novembre** l'INE publica a internet la relació definitiva de meses i locals, que també s'exposa a cada ajuntament.",
      `**Si encara tens dubtes:** amb Cl@ve pots veure la inscripció completa al cens a la ${a("seu de l'INE", URL.inscription)}; si no, pregunta a l'ajuntament o truca gratis a l'Oficina del Cens Electoral, 900 343 232. Només pots votar a la teva mesa.`,
      `El Ministeri de l'Interior assenyala ${a("29neleccionesgenerales.es", URL.site29n)} com el web oficial d'aquestes eleccions.`,
    ],
    postTitle: "Vot per correu",
    post: [
      `Si no hi seràs el dia de la votació o no hi pots anar en persona, el vot per correu es demanava a Correus **fins al dijous 19 de novembre**, amb el document d'identitat original (mai una fotocòpia) o per internet al ${a("web de Correus", URL.correos)} amb certificat digital o DNI electrònic; aquest termini ja s'ha acabat. Si el vas demanar, les paperetes arriben per correu certificat entre el 9 i el 22 de novembre, i el vot es lliura a Correus **fins al dijous 26 de novembre, com a molt a les 14 h** (la Junta Electoral Central va allargar el termini, que era el 25), gratis. Si la sol·licitud s'accepta, ja no pots votar en persona. Pas a pas, i què fer si no t'han arribat les paperetes: ${b2link("postalVote", "ca", "la guia del vot per correu")}.`,
    ],
    dayTitle: "Horari per votar i quin document portar",
    day: [
      "**Horari:** de 9:00 a 20:00 el diumenge 29 de novembre. Si a les 20:00 ets a dins o a la porta, encara pots votar. Només pots votar a la teva mesa.",
      `**Document:** DNI, passaport o carnet de conduir originals, amb foto (${a("LOREG, article 85", URL.loreg85)}). El DNI i el passaport valen encara que estiguin caducats; no valen fotocòpies ni el resguard de renovació del DNI.`,
      `**DNI del mòbil (MiDNI):** val. El 5 de novembre de 2026 la Junta Electoral Central va aixecar la suspensió que havia acordat el 26 de març (Acord 94/2026), en confirmar el Ministeri de l'Interior que cada mesa tindrà un dispositiu amb càmera per comprovar el codi QR temporal que genera l'aplicació, que s'ha d'obrir davant de la mesa (${a("Acord 334/2026", URL.midni)}). L'app de la DGT, MiDGT, continua sense valer.`,
      "**Enquestes i campanya:** no se'n poden publicar del dimarts 24 al dissabte 28 de novembre. La campanya acaba a mitjanit del divendres 27, i el dissabte 28 és la jornada de reflexió.",
      "**Kit de vot en braille:** per a qui llegeix braille i té reconeguda una discapacitat igual o superior al 33 % o està afiliat a l'ONCE; es demana al Ministeri de l'Interior fins al dilluns 2 de novembre.",
      `**Si treballes aquell dia:** tens dret a fins a quatre hores retribuïdes per votar, proporcionals si fas jornada parcial (Reial decret 605/1999, article 13). La Generalitat ja les ha fixades per al 29N: de cap a quatre hores, segons quant coincideixi la teva jornada amb l'horari de votació (${a("Ordre EMT/232/2026", URL.leave)}, DOGC del 20 de novembre); la taula, més avall. El permís de fins a quatre hores per demanar el vot per correu si treballaves lluny de casa es va acabar amb el termini de sol·licitud, el 19 de novembre.`,
    ],
    leaveTitle: "Quantes hores et donen per anar a votar si treballes el 29N?",
    leave: `**Fins a quatre hores, pagades.** Si el diumenge 29 treballes, l'empresa t'ha de donar un permís **retribuït i no recuperable** de fins a quatre hores, segons quant se solapi el teu horari amb el de votació, de 9:00 a 20:00. A tot Espanya ho mana el ${a("Reial decret 605/1999, article 13", URL.rd605)}: «hasta cuatro horas libres para el ejercicio del derecho del voto, que serán retribuidas». A Catalunya, la Generalitat ho concreta per al 29N a l'${a("Ordre EMT/232/2026", URL.leave)} (DOGC núm. 9799, 20 de novembre de 2026):`,
    leaveCaption: "Permís per votar el 29 de novembre a Catalunya, segons quant coincideix la teva jornada amb l'horari de votació (9:00-20:00)",
    leaveHeaders: ["La teva jornada coincideix amb l'horari de votació…", "Permís retribuït"],
    leaveRows: [
      ["4 hores o més", "**4 hores**"],
      ["Més de 2 i menys de 4 hores", "**2 hores**"],
      ["2 hores o menys", "Cap"],
      ["Gens (el teu horari no s'hi solapa)", "Cap"],
    ],
    leaveNote: "Ordre EMT/232/2026, article 1. Si aquell dia fas una jornada més curta que l'habitual, el permís es redueix en proporció.",
    leaveItems: [
      "**Quan:** el moment el decideix l'empresa, dins de l'horari de votació (article 2).",
      "**Justificant:** l'empresa et pot demanar el justificant d'haver votat que expedeix la mesa electoral (article 3); si te'l demanarà, demana'l a la teva mesa quan votis.",
      "**Treballadors públics:** el personal de la Generalitat, dels ajuntaments i de l'Administració de l'Estat té els mateixos permisos (article 10).",
      `**Membres de mesa i interventors:** jornada completa el 29 i les cinc primeres hores de la seva jornada del dilluns 30 de novembre, encara que el diumenge facin festa (articles 4 i 5): ${b2link("mesa", "ca", "permisos i dieta de 75 € dels membres de mesa")}.`,
      "**Fora de Catalunya:** l'Estat o la comunitat autònoma amb competències laborals en fixa el detall (Reial decret 605/1999, article 13).",
    ],
    abroadTitle: "Si ets a l'estranger",
    abroad: [
      "**Des de l'estranger només voten els espanyols inscrits al cens electoral**: la guia d'Interior diu «Pueden votar todos los españoles mayores de edad inscritos en el censo electoral, tanto residentes en España como residentes en el extranjero» (llegit el 25 de novembre de 2026); un estranger no pot votar en aquestes eleccions, visqui on visqui.",
      "**Temporalment a l'estranger** però resident a Espanya: inscriu-te al consolat com a no resident i demana-hi el vot **fins al 31 d'octubre** (es pot fer tot alhora). La documentació s'envia a partir del 3 de novembre i, segons l'INE, el vot s'ha de remetre per correu certificat abans de les 14 h del 26 de novembre.",
      "**Residents a l'estranger (CERA):** no cal demanar res. El primer enviament va sortir del 24 d'octubre a l'1 de novembre (la Junta Electoral Central el va ampliar des del 30 d'octubre) i les paperetes surten del 4 al 8 de novembre (fins al 14 si es recorren candidatures). També es poden descarregar: seran en línia el 7 de novembre com a molt tard, segons el Ministeri de l'Interior, i fins al 26 de novembre, segons l'INE. Envia el vot al consolat per correu certificat **fins al 24 de novembre** o vota en persona al consolat o centre habilitat **del 21 al 26 de novembre**.",
      "**Residents a l'estranger que són a Espanya:** podien demanar el vot per correu a qualsevol oficina de Correus fins al 19 de novembre.",
    ],
    muniTitle: "Després: municipals del 23 de maig de 2027",
    muni: [
      "Per llei, les eleccions locals se celebren el quart diumenge de maig, així que les properes estan previstes per al **23 de maig de 2027**. A les generals només hi voten els ciutadans espanyols, però els **ciutadans de la UE** residents a Espanya poden votar a les municipals si estan empadronats i han manifestat la voluntat de votar, **fins al 30 de desembre de 2026** per al 2027.",
      `Els ciutadans de la UE poden fer aquesta declaració en línia a la ${a("seu de l'INE", URL.eu)}, per correu o a l'ajuntament, i serveix per a les eleccions següents. Alguns nacionals de fora de la UE amb conveni de reciprocitat també poden votar, però ho han de sol·licitar cada vegada: per al 2027, entre l'1 de desembre de 2026 i el 15 de gener de 2027. Els països, les condicions i els impresos són a ${b2link("foreignVote", "ca", "la guia del vot dels estrangers a les municipals del 2027")}.`,
    ],
    faq: [
      { question: "Quan són les properes eleccions a Catalunya?", answer: "Les generals, el diumenge 29 de novembre de 2026 (Congrés i Senat). Després, les municipals, previstes per al 23 de maig de 2027: la llei les fixa el quart diumenge de maig i el seu decret s'ha de publicar el 30 de març de 2027. Eleccions al Parlament no n'hi ha de convocades." },
      { question: "Quan són les properes eleccions al Parlament de Catalunya?", answer: "No n'hi ha cap de convocada. Les últimes van ser el 12 de maig de 2024, i la legislatura s'acaba quan es compleixen quatre anys de les eleccions, el 12 de maig de 2028 (Estatut d'Autonomia, article 66), tret que el president de la Generalitat dissolgui abans el Parlament o no hi hagi investidura. Les properes eleccions a Catalunya són les generals del diumenge 29 de novembre de 2026." },
      { question: "On he d'anar a votar el 29 de novembre?", answer: "A la teva mesa, al local electoral que t'indica la consulta de meses i locals de l'INE amb la província, el municipi, la inicial del primer cognom i el carrer, sense identificar-te. El mateix diu la targeta censal que arriba per correu entre el 2 i el 10 de novembre, i el 19 de novembre l'INE publica la llista definitiva." },
      { question: "Puc saber on voto amb el DNI?", answer: "No cal el DNI: el cercador públic de l'INE només demana la província, el municipi i la inicial del primer cognom, i si vols afinar, el carrer; no demana número de document, Cl@ve ni certificat. Amb Cl@ve també pots veure la inscripció completa al cens a la seu de l'INE." },
      { question: "Quin horari hi ha per votar el diumenge 29 de novembre?", answer: "De 9:00 a 20:00. Qui és a dins o a la porta a les 20:00 encara pot votar." },
      { question: "Fins quan es pot demanar el vot per correu?", answer: "Fins al 19 de novembre de 2026, en persona a Correus amb el document original o per internet amb DNI electrònic o certificat digital; aquest termini ja s'ha acabat. Qui el va demanar lliura el vot a Correus fins al dijous 26 de novembre, com a molt a les 14 h (Junta Electoral Central, Acord 418/2026)." },
      { question: "Tinc hores lliures a la feina per anar a votar el 29 de novembre?", answer: "Sí, si treballes aquell dia: fins a quatre hores retribuïdes (Reial decret 605/1999, article 13). A Catalunya, l'Ordre EMT/232/2026 (DOGC del 20 de novembre de 2026) dona quatre hores si la teva jornada coincideix quatre o més amb l'horari de votació (de 9:00 a 20:00), dues hores si coincideix més de dues i menys de quatre, i cap si coincideix dues hores o menys; l'empresa decideix en quin moment i et pot demanar el justificant de vot que expedeix la mesa." },
      { question: "Quin document necessito per votar? Val el DNI del mòbil?", answer: "DNI, passaport o carnet de conduir originals amb foto; el DNI i el passaport valen caducats. L'app MiDNI també val: la Junta Electoral Central en va aixecar la suspensió el 5 de novembre (Acord 334/2026), perquè cada mesa tindrà un lector del seu codi QR temporal, que s'obre davant de la mesa. L'app MiDGT no val." },
      { question: "Puc votar sense DNI?", answer: "Sí, amb el passaport o el carnet de conduir, sempre que portin la teva foto: la llei admet aquests tres documents («documento nacional de identidad, pasaporte o permiso de conducir en que aparezca la fotografía del titular», LOREG, article 85.1). Valen caducats si són els originals, i el DNI també a l'app MiDNI; no valen fotocòpies." },
      { question: "M'he d'inscriure per votar?", answer: "No, si ets espanyol i vius a Espanya: l'INE forma el cens a partir del padró. El cens del 29 de novembre es va tancar l'1 d'agost de 2026." },
      { question: "Què és el Reial decret 806/2026?", answer: "El decret de 5 d'octubre de 2026, publicat al BOE el 6 d'octubre, que dissol el Congrés i el Senat i convoca eleccions per al 29 de novembre. Fixa la campanya del 13 al 27 de novembre i la constitució de les noves Corts el 23 de desembre." },
      { question: "Poden votar els estrangers a Catalunya?", answer: "A les generals, no. Els ciutadans de la UE poden votar a les municipals del 23 de maig de 2027 si manifesten la voluntat de votar fins al 30 de desembre de 2026." },
      { question: "El 29 de novembre és festiu? I el dilluns 30?", answer: `No. El 29 de novembre de 2026 és diumenge, i ni el decret de convocatòria ni el calendari laboral de Catalunya del 2026 fan festiu aquest dia ni el dilluns 30. Si treballes el diumenge, tens dret a fins a quatre hores retribuïdes per votar (Reial decret 605/1999, article 13). Els membres de mesa que treballarien aquell dia tenen permís retribuït de jornada completa i, en tots els casos, cinc hores menys de feina el dilluns 30 de novembre (LOREG, article 28). En alguns municipis el 30 de novembre, Sant Andreu, és festa local: [on és festiu el 30 de novembre](${datePath("ca", "2026-11-30")}). Les botigues poden obrir el diumenge 29, un dels diumenges d'obertura autoritzada a Catalunya${SHOPS_EXCEPT.ca}: ${b2link("shops", "ca", "quines botigues obren el diumenge 29 de novembre")}.` },
      { question: "Què és la jornada de reflexió?", answer: "El dissabte 28 de novembre. La campanya acaba a les 24:00 del divendres 27 (Reial decret 806/2026) i a partir d'aleshores no es pot difondre propaganda electoral ni fer actes de campanya (LOREG, article 53). Les enquestes no es poden publicar del 24 al 28 de novembre." },
    ],
    note: "Els terminis electorals els fixen la llei, la Junta Electoral Central i l'INE: consulta el calendari oficial si una data sembla haver canviat.",
    warnTitle: "Vot per correu: lliura'l fins al 26 de novembre, a les 14 h",
    warn: `El termini per demanar el vot per correu es va acabar el 19 de novembre. Si el vas demanar, lliura'l a Correus fins al dijous 26 de novembre, com a molt a les 14 h (la Junta Electoral Central va allargar el termini, que era el 25); ja no pots votar en persona. ${b2link("postalVote", "ca", "Què fer si no t'han arribat les paperetes")}.`,
  },
};

const MESA_LINK: Record<Locale, string> = {
  ca: "Si t'ha tocat ser membre de mesa: ",
  es: "Si te ha tocado ser miembro de mesa: ",
  en: "If you have been drawn for polling-station duty: ",
};
const MESA_LABEL: Record<Locale, string> = {
  ca: "terminis, excuses i els 75 € de dieta",
  es: "plazos, excusas y los 75 € de dieta",
  en: "deadlines, excuses and the €75 allowance",
};
const NIGHT_LINK: Record<Locale, string> = {
  ca: "La nit del 29: ",
  es: "La noche del 29: ",
  en: "On the night of the 29th: ",
};
const NIGHT_LABEL: Record<Locale, string> = {
  ca: "a quina hora surten els resultats, com compten el vot en blanc i el nul i com es reparteixen els escons (llei d'Hondt i 3 %)",
  es: "a qué hora salen los resultados, cómo cuentan el voto en blanco y el nulo y cómo se reparten los escaños (ley D'Hondt y 3 %)",
  en: "when results come out, how blank and null votes count and how seats are shared out (D'Hondt and the 3 % threshold)",
};
const CANDIDATES_LINK: Record<Locale, string> = {
  ca: "Qui es presenta a cada província: ",
  es: "Quién se presenta en cada provincia: ",
  en: "Who is standing in each province: ",
};
const CANDIDATES_LABEL: Record<Locale, string> = {
  ca: "les llistes de candidats de Barcelona, Girona, Lleida i Tarragona",
  es: "las listas de candidatos de Barcelona, Girona, Lleida y Tarragona",
  en: "the candidate lists for Barcelona, Girona, Lleida and Tarragona",
};

const POLLS_LINK: Record<Locale, string> = {
  ca: "Enquestes oficials publicades abans de la veda del 24 de novembre: ",
  es: "Encuestas oficiales publicadas antes de la veda del 24 de noviembre: ",
  en: "Official polls published before the 24 November blackout: ",
};
const POLLS_LABEL: Record<Locale, string> = {
  ca: "les del CIS i el CEO a Catalunya, amb la fitxa tècnica",
  es: "las del CIS y el CEO en Cataluña, con su ficha técnica",
  en: "the CIS and CEO estimates for Catalonia, with their technical sheets",
};

/**
 * 28 Nov 2026, election weekend (body only; title, description, H1 and lead untouched inside the 11 Nov window,
 * logged in docs/SEO_EXPERIMENTS.md, "28 Nov 2026 — 29N weekend: the short answers on the how-to-vote guide").
 * GSC 22-28 Nov, EN: "how to vote 2026 spain general election" 1,609 impressions at 6.9 (0.4 % CTR), "when are the
 * spanish elections" 443 at 9.8, "spain election date" 338 at 9.7, "... polling stations" 320 at 6.2, "... how to
 * register to vote" 284 at 5.0. The lead answers date, hours, who and register in prose; the questions a voter
 * still has on Saturday and Sunday (ID, who exactly, register, where, results) now sit as one key-facts box
 * right under it, plus a results-time FAQ. `pre` only: from Mon 30 Nov both go (the `after` page has its own
 * past-tense callout); the eve and polling day read `pre`, and every line is true on 28 and 29 Nov.
 *
 * Re-read on 28 Nov 2026, 09:04-09:06 UTC (curl + grep):
 *  - LOREG, BOE open-data API (BOE-A-1985-11672, blocks asegundo, aochentaycuatro, aochentaycinco,
 *    aochentayocho, acientosetentayseis, adoscientosdiez): art. 2.1 "El derecho de sufragio corresponde a los
 *    españoles mayores de edad"; 84.1 "se iniciará a las nueve horas la votación, que continuará sin
 *    interrupción hasta las veinte horas"; 85.1 "documento nacional de identidad, pasaporte o permiso de conducir
 *    en que aparezca la fotografía del titular"; 88.1 electors "que se hallan en el local o en el acceso al mismo"
 *    at 20:00 still vote; 176.1 municipal vote for foreign residents under a treaty and for EU citizens; 210.1
 *    European Parliament vote for EU citizens resident in Spain. No article gives foreigners a general-election vote.
 *  - Interior's 29N "voto presencial" page: "No importa que estos documentos estén caducados, pero deben ser los
 *    originales, no valen fotocopias"; MiDNI listed as valid (JEC Acuerdo 334/2026, MiDGT still suspended).
 *  - Interior's guide note (lamoncloa.gob.es, guia-dudas-elecciones-generales-29n): "Pueden votar todos los
 *    españoles mayores de edad inscritos en el censo electoral"; "el censo es el cerrado a 1 de agosto de 2026";
 *    consultation "del 12 al 19 de octubre".
 *  - Interior's abroad note (voto-extranjero-elecciones-generales-29n): "deberán estar inscritos en el Registro de
 *    Matrícula Consular y en el Censo de Electores Residentes Ausentes (CERA)"; post "hasta el 24 de noviembre";
 *    ballot boxes at the consulate "del 21 al 26 de noviembre".
 *  - INE cid=1700: the finder needs "la provincia, el municipio y la inicial del primer apellido, a través de la
 *    dirección: https://sede.ine.gob.es/ce-mesas/?lang=es_ES"; the finder itself answered 200 ("Provincia,
 *    Municipio e Inicial del Primer Apellido) son obligatorios"; its certificate chain does not verify from this
 *    server, read with curl -k).
 *  - Interior's results note of 26 Nov 2026 (RESULTS_NOTE, above SOURCES; lamoncloa.gob.es, HTTP 200): "Desde las 21 horas, tras
 *    el cierre de los colegios electorales en Canarias, la página web y la aplicación móvil empezarán a difundir
 *    los primeros resultados del escrutinio"; "Avances de participación mostrará los datos disponibles a las 14:00
 *    y a las 18:00 horas". The results site itself is NOT named or linked here: that is the switch in
 *    programmatic/elections/results-night.ts (owner decision pending).
 *  - General count 4-7 Dec: LOREG arts. 103.1 and 107.2, as already quoted in election-after.ts (read 24 Nov).
 */

export const WEEKEND_FACTS: Record<Locale, { title: string; items: { label: string; value: string }[]; faq: { question: string; answer: string } }> = {
  ca: {
    title: "Votar el diumenge 29 de novembre: les respostes ràpides",
    items: [
      { label: "Quan", value: `Diumenge 29 de novembre de 2026, **de 9:00 a 20:00** ([LOREG, art. 84.1](${URL.loreg}#aochentaycuatro)). Si a les 20:00 ets a dins o a la porta, encara pots votar (art. 88.1).` },
      { label: "Quin document cal portar", value: `DNI, passaport o carnet de conduir **originals** amb la teva foto ([art. 85.1](${URL.loreg85})). Valen encara que estiguin caducats, segons el Ministeri de l'Interior; les fotocòpies, no. L'app MiDNI val; MiDGT, no.` },
      { label: "Qui pot votar", value: "Els espanyols majors d'edat inscrits al cens electoral (art. 2). **Els estrangers residents, també els ciutadans de la UE, no poden votar a les generals**: la llei només els deixa votar a les municipals (ciutadans de la UE i de països amb tractat) i, als de la UE, també a les europees (arts. 176 i 210)." },
      { label: "Inscriure's per votar", value: "No cal fer res ara. Si vius a Espanya, ets al cens automàticament a partir del padró; el cens del 29 de novembre es va tancar l'1 d'agost de 2026 i les reclamacions van ser del 12 al 19 d'octubre. Els espanyols que viuen a l'estranger voten inscrits al CERA, a través del registre de matrícula consular: l'enviament per correu (fins al 24 de novembre) i les urnes dels consolats (del 21 al 26 de novembre) ja s'han tancat." },
      { label: "On votar", value: `A la [consulta de mesa i local electoral de l'INE](${URL.mesas}): província, municipi i inicial del primer cognom; sense DNI ni Cl@ve.` },
      { label: "Resultats", value: `La votació acaba a les 20:00 (a les Canàries, a les 21:00 hora peninsular). El Ministeri de l'Interior anuncia que el seu web i la seva app de resultats començaran a difondre els primers resultats provisionals **des de les 21:00**, després del tancament a les Canàries, i durant el dia la participació de les 14:00 i les 18:00 ([nota de premsa del 26 de novembre](${RESULTS_NOTE})). L'escrutini general, el definitiu, és del 4 al 7 de desembre. Més a ${b2link("electionNight", "ca", "a quina hora surten els resultats")}.` },
    ],
    faq: { question: "A quina hora surten els resultats de les eleccions del 29 de novembre?", answer: "La votació acaba a les 20:00 (a les Canàries, a les 21:00 hora peninsular). El Ministeri de l'Interior anuncia que el seu web i la seva app de resultats començaran a difondre els primers resultats provisionals des de les 21:00, després del tancament a les Canàries (nota de premsa del 26 de novembre de 2026). El resultat oficial surt de l'escrutini general de les juntes electorals provincials, del 4 al 7 de desembre." },
  },
  es: {
    title: "Votar el domingo 29 de noviembre: las respuestas rápidas",
    items: [
      { label: "Cuándo", value: `Domingo 29 de noviembre de 2026, **de 9:00 a 20:00** ([LOREG, art. 84.1](${URL.loreg}#aochentaycuatro)). Si a las 20:00 estás dentro o en la puerta, aún puedes votar (art. 88.1).` },
      { label: "Qué documento llevar", value: `DNI, pasaporte o carné de conducir **originales** con tu foto ([art. 85.1](${URL.loreg85})). Valen aunque estén caducados, según el Ministerio del Interior; las fotocopias, no. La app MiDNI vale; MiDGT, no.` },
      { label: "Quién puede votar", value: "Los españoles mayores de edad inscritos en el censo electoral (art. 2). **Los extranjeros residentes, también los ciudadanos de la UE, no pueden votar en unas generales**: la ley solo les deja votar en las municipales (ciudadanos de la UE y de países con tratado) y, a los de la UE, también en las europeas (arts. 176 y 210)." },
      { label: "Inscribirse para votar", value: "No hay que hacer nada ahora. Si vives en España, estás en el censo automáticamente a partir del padrón; el censo del 29 de noviembre se cerró el 1 de agosto de 2026 y las reclamaciones fueron del 12 al 19 de octubre. Los españoles que viven en el extranjero votan inscritos en el CERA, a través del registro de matrícula consular: el envío por correo (hasta el 24 de noviembre) y las urnas de los consulados (del 21 al 26 de noviembre) ya han cerrado." },
      { label: "Dónde votar", value: `En la [consulta de mesa y local electoral del INE](${URL.mesas}): provincia, municipio e inicial del primer apellido; sin DNI ni Cl@ve.` },
      { label: "Resultados", value: `La votación termina a las 20:00 (en Canarias, a las 21:00 hora peninsular). El Ministerio del Interior anuncia que su web y su app de resultados empezarán a difundir los primeros resultados provisionales **desde las 21:00**, tras el cierre en Canarias, y durante el día la participación de las 14:00 y las 18:00 ([nota de prensa del 26 de noviembre](${RESULTS_NOTE})). El escrutinio general, el definitivo, es del 4 al 7 de diciembre. Más en ${b2link("electionNight", "es", "a qué hora salen los resultados")}.` },
    ],
    faq: { question: "¿A qué hora salen los resultados de las elecciones del 29 de noviembre?", answer: "La votación termina a las 20:00 (en Canarias, a las 21:00 hora peninsular). El Ministerio del Interior anuncia que su web y su app de resultados empezarán a difundir los primeros resultados provisionales desde las 21:00, tras el cierre en Canarias (nota de prensa del 26 de noviembre de 2026). El resultado oficial sale del escrutinio general de las juntas electorales provinciales, del 4 al 7 de diciembre." },
  },
  en: {
    title: "Voting on Sunday 29 November: the short answers",
    items: [
      { label: "When", value: `Sunday 29 November 2026, **9:00 to 20:00** ([electoral law, art. 84.1](${URL.loreg}#aochentaycuatro)). If you are inside or at the door at 20:00, you can still vote (art. 88.1).` },
      { label: "What ID to bring", value: `Your **original** DNI, passport or driving licence with your photo ([art. 85.1](${URL.loreg85})). Expired documents are valid, according to the Interior Ministry; photocopies are not. The MiDNI app is accepted; MiDGT is not.` },
      { label: "Who can vote", value: "Spanish citizens aged 18 or over who are on the electoral roll (art. 2). **EU citizens and other foreign residents cannot vote in a general election**: the law lets foreign residents vote only in municipal elections (EU citizens and nationals of countries with a treaty) and EU citizens also in European Parliament elections (arts. 176 and 210)." },
      { label: "Register to vote", value: "There is nothing to register for now. Spanish citizens living in Spain are put on the roll automatically from the municipal register; the roll for 29 November closed on 1 August 2026, and claims ran from 12 to 19 October. Spaniards living abroad vote on the overseas roll (CERA), through their consulate's register: posting the vote (by 24 November) and the consulate ballot boxes (21 to 26 November) are closed." },
      { label: "Where to vote", value: `The INE's [polling-station finder](${URL.mesas}): province, town and the first letter of your first surname; no ID number or login.` },
      { label: "Results", value: `Polls close at 20:00 (21:00 mainland time in the Canary Islands). The Interior Ministry says its results website and app will start showing the first provisional results **from 21:00**, after the Canary Islands close, and turnout as of 14:00 and 18:00 during the day ([press note of 26 November](${RESULTS_NOTE})). The final count, by the provincial boards, runs from 4 to 7 December. More in ${b2link("electionNight", "en", "when the results come out")}.` },
    ],
    faq: { question: "What time do the results of the 29 November election come out?", answer: "Polls close at 20:00 (21:00 mainland time in the Canary Islands). The Interior Ministry says its results website and app will start publishing the first provisional results from 21:00, after the Canary Islands close (press note of 26 November 2026). The official result comes from the provincial electoral boards' general count, 4 to 7 December." },
  },
};

/**
 * 24 Nov 2026 (body only, docs/SEO_EXPERIMENTS.md, "24 Nov 2026 — 29N guides after the vote"): from Mon 30 Nov the
 * guide says the vote is held, looks to the municipal elections, replaces the what-to-do sections (where, hours and
 * ID, paid time off, postal deadlines, overseas vote) by one past-tense paragraph and drops the FAQ questions that
 * only made sense before the vote (voting-after.ts). Each stretch is an `electionPhased` block whose `pre` is the text
 * that was live; title, description and lead are untouched.
 */
/**
 * 25 Nov 2026 (body only): from Thu 26 Nov 14:00 (content/election-phased.ts, `handin` variant) the postal hand-in
 * deadline is past. The same callout as the postal guide (postal-handin.ts) replaces the "hand it in by" warning and
 * the postal section; the three FAQ answers that said "hand it in / must be handed in by 26 Nov" read in the past.
 * Pairs [was, becomes] per language; each must match exactly one answer (checked in body()).
 */
const HANDIN_FAQ: Record<Locale, [string, string][]> = {
  en: [
    ["and must be handed in by 26 November, 14:00 at the latest (extended by the Central Electoral Board)", "and had to be handed in by 26 November, 14:00 (extended by the Central Electoral Board; that deadline has passed)"],
    ["the vote must be handed in at Correos by Thursday 26 November, 14:00 at the latest (Central Electoral Board, Agreement 418/2026).", "the vote had to be handed in at Correos by Thursday 26 November, 14:00 (Central Electoral Board, Agreement 418/2026); that deadline has passed."],
  ],
  es: [["Quien lo pidió entrega el voto en Correos hasta el jueves 26 de noviembre, como máximo a las 14 h (Junta Electoral Central, Acuerdo 418/2026).", "Quien lo pidió tenía que entregar el voto en Correos hasta el jueves 26 de noviembre a las 14 h (Junta Electoral Central, Acuerdo 418/2026); ese plazo ya ha terminado."]],
  ca: [["Qui el va demanar lliura el vot a Correus fins al dijous 26 de novembre, com a molt a les 14 h (Junta Electoral Central, Acord 418/2026).", "Qui el va demanar havia de lliurar el vot a Correus fins al dijous 26 de novembre a les 14 h (Junta Electoral Central, Acord 418/2026); aquest termini ja s'ha acabat."]],
};

function handinFaq(locale: Locale, items: { question: string; answer: string }[]) {
  let out = items;
  for (const [was, becomes] of HANDIN_FAQ[locale]) {
    const hits = out.filter((item) => item.answer.includes(was)).length;
    if (hits !== 1) throw new Error(`voting FAQ (${locale}) no longer holds the hand-in sentence handin needs to correct (${hits} matches): ${was.slice(0, 50)}`);
    out = out.map((item) => (item.answer.includes(was) ? { ...item, answer: item.answer.replace(was, becomes) } : item));
  }
  return out;
}

/**
 * 26 Nov 2026 (factual correction, logged in docs/SEO_EXPERIMENTS.md): the lead's "key dates" clause still told
 * readers to request and hand in the postal vote after both deadlines had passed. Same dates (Correos and JEC
 * Acuerdo 418/2026: request by 19 Nov, hand-in by 26 Nov 14:00), past tense; nothing else in the lead changes.
 */
const HANDIN_LEAD: Record<Locale, [string, string]> = {
  ca: [
    "el vot per correu es demana a Correus **fins al 19 de novembre** i es lliura fins al 26 a les 14 h",
    "el vot per correu es demanava a Correus **fins al 19 de novembre** i es lliurava fins al 26 a les 14 h (tots dos terminis ja s'han tancat)",
  ],
  es: [
    "el voto por correo se pide en Correos **hasta el 19 de noviembre** y se entrega hasta el 26 a las 14 h",
    "el voto por correo se pedía en Correos **hasta el 19 de noviembre** y se entregaba hasta el 26 a las 14 h (los dos plazos ya han cerrado)",
  ],
  en: [
    "request a postal vote at Correos **by 19 November** and hand it in by 26 November at 14:00",
    "postal votes were requested at Correos **by 19 November** and handed in by 26 November at 14:00 (both deadlines have passed)",
  ],
};

function handinLead(locale: Locale, text: string): string {
  const [was, becomes] = HANDIN_LEAD[locale];
  if (!text.includes(was)) throw new Error(`voting lead (${locale}) no longer holds the postal deadlines HANDIN_LEAD corrects`);
  return text.replace(was, becomes);
}

/** The block with a `handin` variant: what it reads from Thu 26 Nov 14:00 until the `after` phase. */
const withHandin = (block: Block, handin: Block[]): Block => ({ ...block, handin }) as Block;

function body(locale: Locale) {
  const t = COPY[locale];
  const x = VOTING_AFTER[locale];
  // The results-time question goes last so the `after` FAQ's positions (faqKeep, faqReplace) stay as they were; it is dropped from 30 Nov.
  const weekendFaq = WEEKEND_FACTS[locale].faq;
  if (!t.lead.includes(x.leadFrom)) throw new Error(`voting lead (${locale}) no longer holds the clause voting-after.ts corrects`);
  const leadAfter = t.lead.replace(x.leadFrom, x.leadTo);
  const nextPre = [...h2(t.nextTitle, ...t.next), table(t.nextCaption, t.nextHeaders, t.nextRows, t.nextNote)];
  const nextAfter = [...h2(x.nextTitle, x.nextLead, ...t.next.slice(1)), table(x.nextCaption, t.nextHeaders, x.nextRows, x.nextNote)];
  const next = [phased(nextPre, nextAfter)];
  const wherePre = [...h2(t.whereTitle), list(...t.where), callout("warning", t.warnTitle, t.warn)];
  const where = [withHandin(phased(wherePre, []), [...h2(t.whereTitle), list(...t.where)])];
  // After the vote the "missing from the list on the day" paragraph (the census office's election-day line) is dropped.
  const registerAfter = t.register
    .filter((paragraph) => !paragraph.includes("900 343 232"))
    .map((paragraph) => paragraph.replace(" So there is nothing to sign up for: just check where you vote with the INE's finder.", ""));
  const register = [phased(h2(t.registerTitle, ...t.register), h2(t.registerTitle, ...registerAfter))];
  const calendar = [...h2(t.calTitle), table(t.calCaption, t.calHeaders, t.calRows, t.calNote), callout("official", verifiedLine(locale, VERIFIED), t.note)];
  // 21 Nov 2026 (body only, docs/SEO_EXPERIMENTS.md, "21 Nov 2026 — 29N election-week questions"): the paid hours to vote
  // from Ordre EMT/232/2026 (DOGC 20 Nov), in a section of their own right after hours and ID, in every edition.
  const leave = [...h2(t.leaveTitle, t.leave), table(t.leaveCaption, t.leaveHeaders, t.leaveRows, t.leaveNote), list(...t.leaveItems)];
  const dayPre = [...h2(t.dayTitle), list(...t.day), ...leave];
  const day = [phased(dayPre, h2(x.ranTitle, x.ran))];
  // 18 Nov 2026 (body only, docs/SEO_EXPERIMENTS.md, "18 Nov 2026 — 29N election-day layer"): the sections in the order
  // each edition's queries ask. English: "how to register to vote" (1,602 impressions at 5.8 in 14 days), "how to vote",
  // "dates", "polling stations", so registration, where, hours and ID, then the calendar; "next elections in Catalonia"
  // (what the Catalan and Spanish queries ask first) moves down. ca/es keep it first and get registration after "where".
  // 5 Dec 2026 (lot 47A, docs/SEO_EXPERIMENTS.md "2026-12-05 — Owner exception: how-to-vote EN"): after the vote,
  // "who can vote on 23 May 2027" (voting-2027.ts, one variant per registration deadline) right under the callout in
  // English, right after "next elections" in Catalan and Spanish (body only there).
  const voters = [phased([], voters2027(locale))];
  const order =
    locale === "en"
      ? [...voters, ...register, ...where, ...day, ...calendar, withHandin(phased(h2(t.postTitle, ...t.post), []), [...h2(t.postTitle), handinPastCallout(locale, null)]), ...next]
      : [...next, ...voters, ...where, ...register, ...calendar, ...day, withHandin(phased(h2(t.postTitle, ...t.post), []), [...h2(t.postTitle), handinPastCallout(locale, null)])];
  // From 30 Nov the English lead is the 2027 one (voting-2027.ts, owner's exception of 5 Dec 2026); ca/es keep the
  // 29N lead with its one clause corrected (voting-after.ts).
  const afterLead = locale === "en" ? enLead2027() : [lead(handinLead(locale, leadAfter))];
  return [
    // The lead's one false clause from 30 Nov (voting-after.ts): "the next election is on 29 November".
    // From 26 Nov 14:00 the lead's postal deadlines read in the past (HANDIN_LEAD); from 30 Nov the after lead.
    withHandin(phased([lead(t.lead)], afterLead), [lead(handinLead(locale, t.lead))]),
    // 28 Nov 2026 (election weekend, body only): the short answers under the lead, until polling day (WEEKEND_FACTS).
    phased([keyFacts(WEEKEND_FACTS[locale].title, WEEKEND_FACTS[locale].items)], []),
    // 13 Nov 2026: "En català · En castellano · In English" under the answer (GSC: Spanish queries land on the English edition at position 3-6; docs/SEO_EXPERIMENTS.md, "13 Nov 2026 — 29N results night").
    languageLinks(),
    phased([], [callout("info", x.calloutTitle, x.callout)]),
    ...order,
    phased([...h2(t.abroadTitle), list(...t.abroad)], []),
    ...h2(t.seatsTitle, ...t.seats),
    list(
      MESA_LINK[locale] + b2link("mesa", locale, MESA_LABEL[locale]) + ".",
      NIGHT_LINK[locale] + b2link("electionNight", locale, NIGHT_LABEL[locale]) + ".",
      CANDIDATES_LINK[locale] + b2link("candidates", locale, CANDIDATES_LABEL[locale]) + ".",
      `${POLLS_LINK[locale]}[${POLLS_LABEL[locale]}](${pollsPath(locale)}).`,
    ),
    // After the vote the "who can vote on 23 May 2027" section above says this with the deadlines of the day.
    phased(h2(t.muniTitle, ...t.muni), []),
    withHandin(phased([faq([...t.faq, weekendFaq])], [faq(t.faq.flatMap((item, index) => (x.faqReplace[index] ? [{ ...item, answer: x.faqReplace[index] }] : x.faqKeep.includes(index) ? [item] : [])))]), [faq([...handinFaq(locale, t.faq), weekendFaq])]),
    ...b2Related(["postalVote", "mesa", "electionNight", "congressResults", "parliamentResults", "municipalResults"], locale),
  ];
}

export const VOTING: B2Article = {
  key: "voting",
  entryKey: "guide-how-to-vote-catalonia",
  categoryKey: "public-services",
  sources: SOURCES,
  heroKey: "eleccions-urnes-congres-senat",
  heroAlt: {
    ca: "Dues urnes en una mesa electoral, la transparent del Congrés i la sèpia del Senat",
    es: "Dos urnas en una mesa electoral, la transparente del Congreso y la sepia del Senado",
    en: "Two ballot boxes at a polling table: the clear one for Congress and the sepia one for the Senate",
  },
  heroCaption: {
    ca: "A les generals es vota amb dues urnes: Congrés i Senat.",
    es: "En las generales se vota en dos urnas: Congreso y Senado.",
    en: "In a general election you vote in two boxes: Congress and Senate.",
  },
  secondaryKey: "eleccions-congres-diputats-facana",
  secondaryAlt: {
    ca: "La façana del Congrés dels Diputats a Madrid",
    es: "La fachada del Congreso de los Diputados en Madrid",
    en: "The front of the Congress of Deputies in Madrid",
  },
  secondaryCaption: {
    ca: "El Congrés dels Diputats; Catalunya n'escull 48 dels 350 escons.",
    es: "El Congreso de los Diputados; Cataluña elige 48 de los 350 escaños.",
    en: "The Congress of Deputies; Catalonia elects 48 of its 350 seats.",
  },
  verifiedAt: VERIFIED,
  publishedAt: "2026-10-12T22:30:00+02:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [locale, { ...META[locale], blocks: body(locale) }]),
  ) as B2Article["editions"],
};

export { META as VOTING_META };
