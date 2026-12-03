import type { Locale } from "@/lib/i18n/config";

/** Editorial copy for the public holiday guide, as supplied. */

export interface HolidayCopy {
  path: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;

  lead: string[];
  directAnswerTitle: string;
  directAnswer: string;

  keyFactsTitle: string;
  keyFacts: { label: string; value: string }[];

  tableTitle: string;
  tableCaption: string;
  tableHeaders: string[];
  /** `{bcn}`: Barcelona's two local days, linked to its town page (rendered from the payload); `{local}`: the local-days section. */
  tableNote: string;

  /**
   * The last Catalonia-wide days of 2026, on the first screen under the 2027
   * table (3 Nov 2026). "Last of 2026" rather than "left in 2026", so it stays
   * true after 8 December. `{days}`, `{dec7}` (both linked to their date
   * pages), `{link}` (the 2026 section below).
   */
  last2026Title: string;
  last2026: string;

  /** Which of the twelve are national, and which only Catalan (BOE list). */
  nationalTitle: string;
  national: string[];

  saturdayTitle: string;
  saturday: string[];

  bridgesTitle: string;
  bridgesIntro: string[];

  efficiencyTitle: string;
  efficiencyCaption: string;
  efficiencyHeaders: string[];
  efficiencyNone: string;
  efficiencyDays: (n: number) => string;
  efficiencyResult: (n: number) => string;
  efficiencyNote: string;

  barcelonaTitle: string;
  barcelona: string[];

  aranTitle: string;
  aran: string[];

  /** Easter 2027: which of the days around it are holidays (rows built from the payload). */
  easterTitle: string;
  easterIntro: string;
  easterHeaders: string[];
  easterNames: { maundy: string; sunday: string };
  easterStatus: { maundy: string; holiday: string; exceptAran: string; sunday: string; barcelona: string };
  /** `{from}`, `{to}`: the school Easter holidays (Ordre EDF/66/2026). */
  easterSchool: string;
  /** Printed only when Easter Sunday is also the March clock change (2027: 28 March). */
  easterClockChange: string;
  /** One sentence linking the Easter 2027 guide. */
  easterGuide: string;

  /**
   * Local holidays of other towns: when next year's order appears, the days
   * the largest towns' councils have already approved (table), where this
   * year's are, and the calendar feeds. `{asOf}` (the day the open data was
   * read), `{approved}` (towns with council-approved 2027 days), `{shown}`
   * (rows in the table), `{towns}`, `{count}` (how many towns have a page),
   * `{example}` (a town page's "add to calendar" block).
   */
  localTitle: string;
  local: string[];
  localTableCaption: string;
  localTableHeaders: [string, string, string];
  /** The 2027 cell of a town whose council has not approved its days (none read yet). */
  localNotYet: string;
  localTableNote: string;
  localFeeds: string;
  /** Under the downloadable file: the town feeds, which carry the local days and update themselves. `{link}`: the local section. */
  calendarTowns: string;

  /** The current year, for searches that still name it. `{last}`, `{dec7}`, `{bcn}`. */
  year2026Title: string;
  year2026Intro: string;
  year2026Note: string;

  /** One line to the school calendar, for parents. */
  schoolLine: string;

  calendarTitle: string;
  calendarIntro: string;
  calendarDownload: string;
  calendarFilename: string;
  calendarNote: string;

  closingTitle: string;
  closing: string[];

  /** Weekday names, index 0 = Sunday, for rendering dates from ISO. */
  weekdays: string[];
  months: string[];
}

const efficiencyLabels = {
  ca: { none: "Cap", day: (n: number) => (n === 1 ? "1 dia" : `${n} dies`), result: (n: number) => `${n} dies` },
  es: { none: "Ninguno", day: (n: number) => (n === 1 ? "1 día" : `${n} días`), result: (n: number) => `${n} días` },
  en: { none: "None", day: (n: number) => (n === 1 ? "1 day" : `${n} days`), result: (n: number) => `${n} days` },
};

export const COPY: Record<Locale, HolidayCopy> = {
  ca: {
    path: "guies/calendari-laboral-catalunya",
    title: "Calendari laboral 2027 a Catalunya: tots els festius, ponts i dies per demanar vacances",
    seoTitle: "Calendari laboral 2027 Catalunya: festius, ponts i Pasqua",
    seoDescription:
      "Els 12 festius 2027 a Catalunya: 1 i 6 gen, 26 i 29 març (Pasqua), 1 maig, 24 juny, 11 set, 12 oct, 1 nov, 6, 8 i 25 des. Últims del 2026: 8, 25 i 26 des.",
    excerpt:
      "Els 12 festius oficials del 2027, els ponts que deixa el calendari i quins dies de vacances rendeixen més. Amb descàrrega per al teu calendari.",

    lead: [
      "Catalunya té 12 festius el 2027: l'1 i el 6 de gener, el 26 i el 29 de març, l'1 de maig, el 24 de juny, l'11 de setembre, el 12 d'octubre, l'1 de novembre i el 6, el 8 i el 25 de desembre. Els fixa l'Ordre EMT/52/2026 (DOGC de l'1 d'abril de 2026) i el BOE del 13 d'octubre de 2026 els recull a la relació estatal de festes del 2027; cada ajuntament hi afegeix dues festes locals.",
      "La distribució deixa diverses oportunitats: Setmana Santa ofereix quatre dies seguits sense gastar vacances, Sant Joan i el 12 d'octubre permeten fer pont demanant un sol dia, i el desembre és especialment favorable per encadenar dies lliures.",
    ],
    directAnswerTitle: "En resum",
    directAnswer:
      "Per a una persona que treballi habitualment de dilluns a divendres, un dels millors moviments del 2027 serà demanar el **dimarts 7 de desembre de 2027**: un sol dia de vacances permet encadenar cinc dies lliures, del 4 al 8 de desembre.",

    keyFactsTitle: "Dades clau",
    keyFacts: [
      { label: "Any", value: "2027" },
      { label: "Festius a tot Catalunya", value: "12" },
      { label: "Festes locals", value: "2 per municipi" },
      { label: "Millor pont d'un dia", value: "7 de desembre de 2027" },
      { label: "Excepció d'Aran", value: "Sí, el 29 de març se substitueix" },
      { label: "Última verificació", value: "27 de novembre de 2026" },
    ],

    tableTitle: "Tots els festius laborals de Catalunya el 2027",
    tableCaption: "Festius laborals a Catalunya, 2027",
    tableHeaders: ["Data", "Dia", "Festiu"],
    tableNote:
      "Font: Ordre EMT/52/2026, de 25 de març (DOGC de l'1 d'abril de 2026), publicada també al BOE del 13 d'octubre de 2026. Cada ajuntament n'hi afegeix dues de locals: a {bcn}; les de les grans ciutats, [més avall]({local}).",

    last2026Title: "Els últims festius del 2026",
    last2026:
      "{days}. El {dec7} no és festiu a Catalunya: només és festa local en alguns municipis. Els dotze dies de l'any són més avall, al [calendari laboral 2026]({link}).",

    nationalTitle: "Quins festius són estatals i quins només de Catalunya?",
    national: [
      "Nou dels dotze festius són comuns a tota Espanya el 2027: l'1 i el 6 de gener, Divendres Sant (26 de març), l'1 de maig, el 12 d'octubre, l'1 de novembre i el 6, el 8 i el 25 de desembre. Els altres tres són propis de Catalunya: el Dilluns de Pasqua Florida (29 de març), Sant Joan (24 de juny) i la Diada (11 de setembre).",
      "El **Dijous Sant** (25 de març de 2027) és festiu a la majoria de comunitats, però **no a Catalunya**. El 15 d'agost i el 26 de desembre, que el 2026 són festius aquí, el 2027 cauen en diumenge i no formen part del calendari català.",
      "Els festius del 2027 de cadascuna de les altres comunitats, amb els seus ponts, són al [calendari laboral 2027 a Espanya per comunitat autònoma](/ca/festius/2027/); la comparació dia per dia, a [festius 2027: Catalunya i la resta d'Espanya](/ca/festius/2027/catalunya/).",
      "Font: Resolució de 8 d'octubre de 2026 de la Direcció General de Treball, que publica la relació de festes laborals del 2027 (BOE del 13 d'octubre de 2026).",
    ],

    saturdayTitle: "Quins festius cauen en dissabte?",
    saturday: [
      "El 2027 hi ha tres dels dotze festius generals que cauen en dissabte: l'1 de maig, l'11 de setembre i el 25 de desembre.",
      "Per a una persona amb jornada ordinària de dilluns a divendres, aquestes dates no generen per si soles un dia laborable addicional de descans. La situació concreta pot variar segons el calendari laboral, els torns i el conveni aplicable.",
      "Si te'ls han de compensar amb un altre dia, i què n'ha dit l'Audiencia Nacional, ho expliquem a [festius en dissabte: et compensen?](/ca/guies/ponts-2027-catalunya/#compensacio-festiu-dissabte).",
    ],

    bridgesTitle: "Els millors ponts del 2027",
    bridgesIntro: [
      "Tot el que ve a continuació pressuposa una setmana laboral habitual de dilluns a divendres. No és una regla universal: torns, convenis i calendaris d'empresa poden canviar-ho del tot.",
      "Si el que busques és el pont d'enguany, el 2026 a Catalunya només és festiu el dimarts 8 de desembre: ho expliquem a [pont de desembre 2026 a Catalunya](/ca/guies/pont-desembre-catalunya/).",
      "Tots els ponts del 2027 en una sola taula, amb els dies de vacances que cal demanar i els ponts de les festes locals de les grans ciutats, són a [ponts 2027 a Catalunya](/ca/guies/ponts-2027-catalunya/).",
      "Els ponts del 2027 de les altres comunitats, o de tot Espanya, amb els festius del BOE de cadascuna, són a [ponts 2027 a Espanya](/ca/festius/2027/ponts/): aquesta pàgina és només per a Catalunya.",
    ],

    efficiencyTitle: "Quins dies val més la pena demanar?",
    efficiencyCaption: "Rendiment de cada dia de vacances",
    efficiencyHeaders: ["Vacances", "Dies que demanes", "Descans total"],
    efficiencyNone: efficiencyLabels.ca.none,
    efficiencyDays: efficiencyLabels.ca.day,
    efficiencyResult: efficiencyLabels.ca.result,
    efficiencyNote:
      "Càlcul editorial de CatalunyaInfo sobre el calendari oficial, per a una setmana de dilluns a divendres. No substitueix el calendari laboral de cada empresa ni el conveni aplicable, i demanar un dia de vacances no vol dir que estigui concedit.",

    barcelonaTitle: "Calendari laboral de Barcelona 2027: les festes locals",
    barcelona: [
      "Els dotze festius generals no són tot el calendari: cada municipi hi afegeix dues festes locals. A Barcelona, l'Ajuntament ja les ha fixades oficialment, de manera que la ciutat té catorze festius el 2027.",
      "Totes dues cauen en dilluns o divendres, de manera que creen directament caps de setmana de tres dies per a moltes persones amb jornada de dilluns a divendres.",
      "Tots els festius de Barcelona, dia a dia i amb les botigues que poden obrir, són a [festius de Barcelona](/ca/festius/barcelona/). Si treballes en un altre municipi, consulta els seus dos festius locals: no els donem per suposats.",
    ],

    aranTitle: "L'excepció d'Aran",
    aran: [
      "Al territori d'Aran el calendari és lleugerament diferent. El **29 de març**, Dilluns de Pasqua Florida, queda **substituït** pel **17 de juny**, Festa d'Aran, que el 2027 cau en dijous.",
      "No és un festiu addicional: és un canvi. Per tant, els càlculs de ponts relacionats amb aquestes dues dates no s'apliquen igual al territori aranès.",
    ],

    easterTitle: "Setmana Santa i Pasqua 2027: quins dies són festius",
    easterIntro:
      "Per [Setmana Santa 2027](/ca/guies/setmana-santa-2027-catalunya/) són festius a Catalunya el Divendres Sant i el Dilluns de Pasqua Florida, de manera que, amb el cap de setmana, fan quatre dies seguits de festa. El Dijous Sant, que és festiu a la majoria de comunitats, aquí és laborable. La Pasqua Granada, set setmanes després, només és festa local als municipis que la trien, com Barcelona.",
    easterHeaders: ["Data", "Dia", "Què és", "És festiu?"],
    easterNames: { maundy: "Dijous Sant", sunday: "Diumenge de Pasqua" },
    easterStatus: {
      maundy: "No a Catalunya (sí a la majoria de comunitats)",
      holiday: "Sí, a tot Catalunya",
      exceptAran: "Sí, a tot Catalunya excepte l'Aran",
      sunday: "Diumenge",
      barcelona: "Festa local a Barcelona, no a tot Catalunya",
    },
    easterSchool:
      "Les vacances escolars de Setmana Santa van del {from} al {to}, tots dos inclosos (Ordre EDF/66/2026): tot el curs és al [calendari escolar 2026-2027](/ca/guies/calendari-escolar-catalunya/).",
    easterClockChange:
      "La matinada del Diumenge de Pasqua també hi ha el [canvi d'hora](/ca/guies/canvi-hora-catalunya/): a les 2 seran les 3, i es dorm una hora menys enmig del pont.",
    easterGuide:
      "Les botigues, el metro, les festes locals que hi toquen i els ponts de Setmana Santa són a [Setmana Santa 2027 a Catalunya](/ca/guies/setmana-santa-2027-catalunya/). El Carnaval també es mou amb la Pasqua: el 2027 va del dijous 4 al dimecres 10 de febrer i no és festiu a Catalunya, però sí festa local en alguns municipis: [Carnestoltes 2027 a Catalunya](/ca/tradicions/carnaval-catalunya/).",

    localTitle: "Festes locals del 2027 de les grans ciutats",
    local: [
      "A més dels dotze festius, cada municipi en té dos de locals, que fixa una ordre del Departament d'Empresa i Treball a proposta dels ajuntaments. L'ordre del 2027 encara no ha sortit: a {asOf}, les dades obertes de la Generalitat no en tenen cap. La del 2026 va sortir al DOGC el 17 de desembre de 2025 (Ordre EMT/208/2025).",
      "Mentrestant, {approved} ajuntaments ja han aprovat els seus dos dies del 2027, segons publiquen ells mateixos. A la taula, les {shown} ciutats més grans de Catalunya: les que ja els tenen aprovats i aquelles de les quals encara no n'hem trobat l'acord, amb els dies del 2026 al costat.",
      "Les festes locals del 2026 i les del 2027 que ja ha aprovat cada ajuntament són a [festius locals per municipi](/ca/festius/), amb una pàgina per a cadascun dels {count} municipis que en tenen ({towns}), i en una sola llista amb cercador a [festius locals de tots els municipis](/ca/guies/festius-locals-catalunya/). Hi afegirem les de l'ordre del 2027 quan surti.",
    ],
    localTableCaption: "Festes locals del 2027 a les ciutats més grans de Catalunya",
    localTableHeaders: ["Municipi", "Festes locals 2027", "El 2026"],
    localNotYet: "Encara no n'hem trobat l'acord de l'ajuntament",
    localTableNote:
      "Dies del 2027 aprovats per cada ajuntament i llegits al seu web, a la seu electrònica o al butlletí provincial: queden pendents de l'ordre del DOGC, que és la que els fa oficials. La font de cada municipi és a la seva pàgina. Els del 2026 són de l'Ordre EMT/208/2025.",
    localFeeds:
      "Per tenir-los al mòbil, la pàgina de cada municipi té el bloc «Afegeix al teu calendari»: una subscripció per a Google Calendar, Apple Calendar o Outlook amb els festius confirmats del municipi, els de tot Catalunya i les dues festes locals, que s'actualitza sola i hi afegirà les festes locals del 2027 quan surti l'ordre. Per exemple, el de {example}.",
    calendarTowns:
      "Aquest fitxer no s'actualitza ni porta festes locals. Per als festius del teu municipi, amb les dues festes locals i al dia, subscriu-te al calendari de la seva pàgina: ho expliquem a [festes locals del 2027]({link}).",

    year2026Title: "Calendari laboral 2026 a Catalunya",
    year2026Intro:
      "El 2026 també té dotze festius a tot Catalunya, fixats per l'Ordre EMT/66/2025. Els últims de l'any són el {last}. El {dec7}, en canvi, no és festiu a Catalunya: només és festa local en alguns municipis.",
    year2026Note:
      "Font: Ordre EMT/66/2025, de 30 d'abril (DOGC del 6 de maig de 2025). A l'Aran, el 26 de desembre se substitueix pel 17 de juny (Festa d'Aran). A Barcelona, les festes locals del 2026 són {bcn}.",

    schoolLine:
      "Si tens fills en edat escolar, les vacances de l'escola no coincideixen amb aquests festius: mira el [calendari escolar 2026-2027](/ca/guies/calendari-escolar-catalunya/).",

    calendarTitle: "Afegeix els festius al teu calendari",
    calendarIntro:
      "El fitxer conté només els **dotze festius oficials de Catalunya**. No inclou ni les festes locals ni els dies de vacances suggerits: aquests són recomanacions editorials, no festius.",
    calendarDownload: "Descarrega els festius (.ics)",
    calendarFilename: "festius-catalunya-2027",
    calendarNote: "Dates transcrites de l'Ordre EMT/52/2026, comprovades amb el BOE del 13 d'octubre i, el 27 de novembre de 2026, amb el calendari del Departament d'Empresa i Treball.",

    closingTitle: "Guarda aquesta guia",
    closing: [
      "Mantindrem aquesta pàgina a la mateixa adreça i l'actualitzarem si hi ha qualsevol modificació oficial o quan es completin els calendaris locals. No caldrà buscar una URL nova l'any que ve.",
    ],

    weekdays: ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"],
    months: ["gener", "febrer", "març", "abril", "maig", "juny", "juliol", "agost", "setembre", "octubre", "novembre", "desembre"],
  },

  es: {
    path: "guias/calendario-laboral-cataluna",
    title: "Calendario laboral 2027 en Cataluña: festivos, puentes y mejores días para pedir vacaciones",
    seoTitle: "Calendario laboral 2027 Cataluña y Barcelona: festivos",
    seoDescription:
      "Los 12 festivos 2027 en Cataluña: 1 y 6 ene, 26 y 29 mar, 1 may, 24 jun, 11 sep, 12 oct, 1 nov, 6, 8 y 25 dic. Barcelona: 17 may y 24 sep. Y los de 2026.",
    excerpt:
      "Los 12 festivos oficiales de 2027, los puentes que deja el calendario y qué días de vacaciones rinden más. Con descarga para tu calendario.",

    lead: [
      "Cataluña tiene 12 festivos en 2027: 1 y 6 de enero, 26 y 29 de marzo, 1 de mayo, 24 de junio, 11 de septiembre, 12 de octubre, 1 de noviembre y 6, 8 y 25 de diciembre. Los fija la Orden EMT/52/2026 (DOGC del 1 de abril de 2026) y el BOE del 13 de octubre de 2026 los recoge en la relación estatal de fiestas de 2027; cada ayuntamiento añade dos fiestas locales.",
      "El reparto de las fechas deja varias oportunidades para quienes trabajan de lunes a viernes: Semana Santa ofrece cuatro días consecutivos sin gastar vacaciones, y pedir un solo día en junio, octubre o diciembre permite crear puentes especialmente largos.",
    ],
    directAnswerTitle: "En resumen",
    directAnswer:
      "La combinación más eficiente: pedir libre el **martes 7 de diciembre de 2027** permite enlazar cinco días consecutivos, del 4 al 8 de diciembre, utilizando un único día de vacaciones.",

    keyFactsTitle: "Datos clave",
    keyFacts: [
      { label: "Año", value: "2027" },
      { label: "Festivos en toda Cataluña", value: "12" },
      { label: "Fiestas locales", value: "2 por municipio" },
      { label: "Mejor puente de un día", value: "7 de diciembre de 2027" },
      { label: "Excepción de Arán", value: "Sí, el 29 de marzo se sustituye" },
      { label: "Última verificación", value: "27 de noviembre de 2026" },
    ],

    tableTitle: "Festivos oficiales en Cataluña en 2027",
    tableCaption: "Festivos laborales en Cataluña, 2027",
    tableHeaders: ["Fecha", "Día", "Festivo"],
    tableNote:
      "Fuente: Orden EMT/52/2026, de 25 de marzo (DOGC del 1 de abril de 2026), recogida también en el BOE del 13 de octubre de 2026. Cada ayuntamiento añade dos fiestas locales: en {bcn}; las de las grandes ciudades, [más abajo]({local}).",

    last2026Title: "Los últimos festivos de 2026",
    last2026:
      "{days}. El {dec7} no es festivo en Cataluña: solo es fiesta local en algunos municipios. Los doce días del año están más abajo, en el [calendario laboral 2026]({link}).",

    nationalTitle: "¿Qué festivos son nacionales y cuáles solo de Cataluña?",
    national: [
      "Nueve de los doce festivos son comunes a toda España en 2027: 1 y 6 de enero, Viernes Santo (26 de marzo), 1 de mayo, 12 de octubre, 1 de noviembre y 6, 8 y 25 de diciembre. Los otros tres son propios de Cataluña: el Lunes de Pascua (29 de marzo), San Juan (24 de junio) y la Diada (11 de septiembre).",
      "El **Jueves Santo** (25 de marzo de 2027) es festivo en la mayoría de comunidades, pero **no en Cataluña**. El 15 de agosto y el 26 de diciembre, que en 2026 son festivos aquí, en 2027 caen en domingo y no forman parte del calendario catalán.",
      "Los festivos de 2027 de cada una de las demás comunidades, con sus puentes, están en el [calendario laboral 2027 en España por comunidad autónoma](/es/festivos/2027/); la comparación día por día, en [festivos 2027: Cataluña y el resto de España](/es/festivos/2027/cataluna/).",
      "Fuente: Resolución de 8 de octubre de 2026 de la Dirección General de Trabajo, por la que se publica relación de fiestas laborales para el año 2027 (BOE del 13 de octubre de 2026).",
    ],

    saturdayTitle: "Festivos que caen en sábado",
    saturday: [
      "Tres de los doce festivos generales caen en sábado: el 1 de mayo, el 11 de septiembre y el 25 de diciembre.",
      "Para una persona con horario habitual de lunes a viernes, estas fechas no generan por sí solas otro día laborable libre. El resultado concreto puede variar según jornada, turnos, calendario de empresa o convenio.",
      "Si te los tienen que compensar con otro día, y qué ha dicho la Audiencia Nacional, lo explicamos en [festivos en sábado: ¿se compensan?](/es/guias/puentes-2027-cataluna/#compensacion-festivo-sabado).",
    ],

    bridgesTitle: "Los mejores puentes de 2027",
    bridgesIntro: [
      "Todo lo que sigue presupone una semana laboral habitual de lunes a viernes. No es una regla universal: turnos, convenios y calendarios de empresa pueden cambiarlo por completo.",
      "Si lo que buscas es el puente de este año, en 2026 en Cataluña solo es festivo el martes 8 de diciembre: lo explicamos en [puente de diciembre 2026 en Cataluña](/es/guias/puente-diciembre-cataluna/).",
      "Todos los puentes de 2027 en una sola tabla, con los días de vacaciones que hay que pedir y los puentes de las fiestas locales de las grandes ciudades, están en [puentes 2027 en Cataluña](/es/guias/puentes-2027-cataluna/).",
      "Los puentes de 2027 de las demás comunidades, o de toda España, con los festivos del BOE de cada una, están en [puentes 2027 en España](/es/festivos/2027/puentes/): esta página es solo para Cataluña.",
    ],

    efficiencyTitle: "Qué días sale más a cuenta pedir",
    efficiencyCaption: "Rendimiento de cada día de vacaciones",
    efficiencyHeaders: ["Vacaciones", "Días solicitados", "Descanso resultante"],
    efficiencyNone: efficiencyLabels.es.none,
    efficiencyDays: efficiencyLabels.es.day,
    efficiencyResult: efficiencyLabels.es.result,
    efficiencyNote:
      "Cálculo editorial de CatalunyaInfo sobre las fechas oficiales, para una semana laboral de lunes a viernes. No sustituye el calendario laboral de cada empresa ni el convenio aplicable, y pedir un día de vacaciones no significa tenerlo concedido.",

    barcelonaTitle: "Calendario laboral Barcelona 2027: festivos locales",
    barcelona: [
      "Los doce festivos generales no son todo el calendario: cada municipio añade dos fiestas locales. Barcelona ya ha aprobado oficialmente las suyas, así que la ciudad tiene catorce festivos en 2027.",
      "Ambas crean fines de semana de tres días para una jornada convencional de lunes a viernes.",
      "Todos los festivos de Barcelona, día a día y con las tiendas que pueden abrir, están en [festivos de Barcelona](/es/festivos/barcelona/). En el resto de municipios deben consultarse sus dos fiestas locales: no las damos por supuestas.",
    ],

    aranTitle: "La excepción de Arán",
    aran: [
      "En Arán el calendario es ligeramente distinto. El **29 de marzo**, Lunes de Pascua Florida, queda **sustituido** por el **17 de junio**, Festa d'Aran, que en 2027 cae en jueves.",
      "No es un festivo adicional: es un cambio. Por tanto, algunos de los cálculos anteriores no se aplican igual en este territorio.",
    ],

    easterTitle: "Semana Santa 2027 en Cataluña: qué días son festivos",
    easterIntro:
      "En [Semana Santa 2027](/es/guias/semana-santa-2027-cataluna/) son festivos en Cataluña el Viernes Santo y el Lunes de Pascua Florida, así que, con el fin de semana, suman cuatro días seguidos de fiesta. El Jueves Santo, festivo en la mayoría de comunidades, aquí es laborable. La Pascua Granada, siete semanas después, solo es fiesta local en los municipios que la eligen, como Barcelona.",
    easterHeaders: ["Fecha", "Día", "Qué es", "¿Es festivo?"],
    easterNames: { maundy: "Jueves Santo", sunday: "Domingo de Pascua" },
    easterStatus: {
      maundy: "No en Cataluña (sí en la mayoría de comunidades)",
      holiday: "Sí, en toda Cataluña",
      exceptAran: "Sí, en toda Cataluña excepto en Arán",
      sunday: "Domingo",
      barcelona: "Fiesta local en Barcelona, no en toda Cataluña",
    },
    easterSchool:
      "Las vacaciones escolares de Semana Santa van del {from} al {to}, ambos incluidos (Orden EDF/66/2026): el curso entero está en el [calendario escolar 2026-2027](/es/guias/calendario-escolar-cataluna/).",
    easterClockChange:
      "La madrugada del Domingo de Pascua también es el [cambio de hora](/es/guias/cambio-hora-espana/): a las 2 serán las 3, y se duerme una hora menos en pleno puente.",
    easterGuide:
      "Las tiendas, el metro, las fiestas locales que caen junto a ella y los puentes de Semana Santa están en [Semana Santa 2027 en Cataluña](/es/guias/semana-santa-2027-cataluna/). El Carnaval también se mueve con la Pascua: en 2027 va del jueves 4 al miércoles 10 de febrero y no es festivo en Cataluña, pero sí fiesta local en algunos municipios: [Carnaval 2027 en Cataluña](/es/tradiciones/carnaval-cataluna/).",

    localTitle: "Fiestas locales 2027 de las grandes ciudades",
    local: [
      "Además de los doce festivos, cada municipio tiene dos fiestas locales, que fija una orden del Departament d'Empresa i Treball a propuesta de los ayuntamientos. La orden de 2027 todavía no ha salido: a {asOf}, los datos abiertos de la Generalitat no tienen ninguna. La de 2026 salió en el DOGC el 17 de diciembre de 2025 (Orden EMT/208/2025).",
      "Mientras tanto, {approved} ayuntamientos ya han aprobado sus dos días de 2027, según publican ellos mismos. En la tabla, las {shown} ciudades más grandes de Cataluña: las que ya los tienen aprobados y aquellas cuyo acuerdo aún no hemos encontrado, con los días de 2026 al lado.",
      "Las fiestas locales de 2026 y las de 2027 que ya ha aprobado cada ayuntamiento están en [festivos locales por municipio](/es/festivos/), con una página para cada uno de los {count} municipios que las tienen ({towns}), y en una sola lista con buscador en [festivos locales de todos los municipios](/es/guias/festivos-locales-cataluna/). Añadiremos las de la orden de 2027 cuando salga.",
    ],
    localTableCaption: "Fiestas locales de 2027 en las ciudades más grandes de Cataluña",
    localTableHeaders: ["Municipio", "Fiestas locales 2027", "En 2026"],
    localNotYet: "Aún no hemos encontrado el acuerdo del ayuntamiento",
    localTableNote:
      "Días de 2027 aprobados por cada ayuntamiento y leídos en su web, en su sede electrónica o en el boletín provincial: quedan pendientes de la orden del DOGC, que es la que los hace oficiales. La fuente de cada municipio está en su página. Los de 2026 son de la Orden EMT/208/2025.",
    localFeeds:
      "Para tenerlos en el móvil, la página de cada municipio tiene el bloque «Añádelo a tu calendario»: una suscripción para Google Calendar, Apple Calendar u Outlook con los festivos confirmados del municipio, los de toda Cataluña y las dos fiestas locales, que se actualiza sola y añadirá las fiestas locales de 2027 cuando salga la orden. Por ejemplo, el de {example}.",
    calendarTowns:
      "Este archivo no se actualiza ni lleva fiestas locales. Para los festivos de tu municipio, con sus dos fiestas locales y al día, suscríbete al calendario de su página: lo explicamos en [fiestas locales 2027]({link}).",

    year2026Title: "Calendario laboral 2026 en Cataluña",
    year2026Intro:
      "2026 también tiene doce festivos en toda Cataluña, fijados por la Orden EMT/66/2025. Los últimos del año son el {last}. El {dec7}, en cambio, no es festivo en Cataluña: solo es fiesta local en algunos municipios.",
    year2026Note:
      "Fuente: Orden EMT/66/2025, de 30 de abril (DOGC del 6 de mayo de 2025). En Arán, el 26 de diciembre se sustituye por el 17 de junio (Festa d'Aran). En Barcelona, las fiestas locales de 2026 son {bcn}.",

    schoolLine:
      "Si tienes hijos en edad escolar, las vacaciones del colegio no coinciden con estos festivos: mira el [calendario escolar 2026-2027](/es/guias/calendario-escolar-cataluna/).",

    calendarTitle: "Añade los festivos a tu calendario",
    calendarIntro:
      "El archivo contiene únicamente los **doce festivos oficiales de Cataluña**. No incluye fiestas locales ni los días de vacaciones sugeridos: eso son recomendaciones editoriales, no festivos.",
    calendarDownload: "Descargar los festivos (.ics)",
    calendarFilename: "festivos-cataluna-2027",
    calendarNote: "Fechas transcritas de la Orden EMT/52/2026, comprobadas con el BOE del 13 de octubre y, el 27 de noviembre de 2026, con el calendario del Departament d'Empresa i Treball.",

    closingTitle: "Guarda esta guía",
    closing: [
      "Mantendremos esta página en la misma dirección y la actualizaremos si hay cualquier modificación oficial o cuando se completen los calendarios locales. No habrá que buscar una URL nueva el año que viene.",
    ],

    weekdays: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
    months: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  },

  en: {
    path: "guides/catalonia-public-holidays",
    title: "Catalonia and Barcelona public holidays 2027: official dates, long weekends and days to take off",
    seoTitle: "Barcelona & Catalonia public holidays 2027: all dates",
    seoDescription:
      "Catalonia's 12 public holidays in 2027: 1 & 6 Jan, 26 & 29 Mar, 1 May, 24 Jun, 11 Sep, 12 Oct, 1 Nov, 6, 8 & 25 Dec. Barcelona adds 17 May and 24 Sep.",
    excerpt:
      "The 12 official 2027 holidays, the long weekends the calendar creates, and which days of leave go furthest. With a calendar file to download.",

    lead: [
      "Catalonia has 12 public holidays in 2027: 1 and 6 January, 26 March (Good Friday), 29 March (Easter Monday), 1 May, 24 June, 11 September, 12 October, 1 November, and 6, 8 and 25 December. They are set by Order EMT/52/2026 (DOGC, 1 April 2026) and appear in the national list of 2027 holidays published in Spain's official gazette (BOE) on 13 October 2026; each town adds two local holidays of its own.",
      "For people who normally work Monday to Friday, the calendar creates several useful opportunities. Easter already produces a four-day break, and a single day of leave in June, October or December can create a four- or five-day one.",
    ],
    directAnswerTitle: "In short",
    directAnswer:
      "The best-value day to take off is Tuesday **7 December 2027**. It connects the weekend with the public holidays on 6 and 8 December, creating five consecutive days off from one day of leave.",

    keyFactsTitle: "Key facts",
    keyFacts: [
      { label: "Year", value: "2027" },
      { label: "Catalonia-wide holidays", value: "12" },
      { label: "Local holidays", value: "2 per municipality" },
      { label: "Best one-day bridge", value: "7 December 2027" },
      { label: "Aran exception", value: "Yes — 29 March is replaced" },
      { label: "Last verified", value: "27 November 2026" },
    ],

    tableTitle: "Official Catalonia public holidays in 2027",
    tableCaption: "Public holidays in Catalonia, 2027",
    tableHeaders: ["Date", "Day", "Holiday"],
    tableNote:
      "Source: Order EMT/52/2026 of 25 March (DOGC, 1 April 2026), also listed in the BOE of 13 October 2026. Each town adds two local holidays: in {bcn}; the largest towns' are [further down]({local}).",

    last2026Title: "The last public holidays of 2026",
    last2026:
      "{days}. {dec7} is not a public holiday in Catalonia, only a local holiday in some towns. All twelve days of the year are further down, in [Catalonia public holidays 2026]({link}).",

    nationalTitle: "Which holidays are national and which only Catalan?",
    national: [
      "Nine of the twelve are common to the whole of Spain in 2027: 1 and 6 January, Good Friday (26 March), 1 May, 12 October, 1 November, and 6, 8 and 25 December. The other three are Catalonia's own: Easter Monday (29 March), Sant Joan (24 June) and the Diada, Catalonia's national day (11 September).",
      "**Maundy Thursday** (25 March 2027) is a holiday in most of Spain, but **not in Catalonia**. 15 August and 26 December, holidays here in 2026, fall on a Sunday in 2027 and are not part of the Catalan calendar.",
      "The 2027 holidays of each of the other regions, with their long weekends, are in the [Spain public holidays 2027 calendar, region by region](/en/holidays/2027/); the day-by-day comparison is in [public holidays 2027: Catalonia vs the rest of Spain](/en/holidays/2027/catalonia/).",
      "Source: Resolution of 8 October 2026 of the Directorate-General for Labour publishing the 2027 list of public holidays (BOE, 13 October 2026).",
    ],

    saturdayTitle: "Which holidays fall on a Saturday?",
    saturday: [
      "Three of the twelve fall on a Saturday in 2027: 1 May, 11 September and 25 December.",
      "For someone on a conventional Monday-to-Friday schedule, these do not by themselves add another weekday off. Actual working calendars differ depending on shifts, collective agreements and employer arrangements.",
      "Whether you should get another day off for them, and what Spain's National High Court has said, is explained in [Saturday holidays: are they made up for?](/en/guides/long-weekends-2027-catalonia/#saturday-holiday-compensation).",
    ],

    bridgesTitle: "The best long weekends in 2027",
    bridgesIntro: [
      "Everything below assumes a conventional Monday-to-Friday working week. It is not a universal rule: shifts, collective agreements and company calendars can change it entirely.",
      "If it is this year's December bridge you are after, in 2026 Catalonia's only holiday that week is Tuesday 8 December, as explained in [December 2026 public holidays in Catalonia](/en/guides/december-long-weekend-catalonia/).",
      "Every 2027 long weekend in one table, with the days of leave to book and the long weekends the largest towns' local holidays add, is in [long weekends 2027 in Catalonia](/en/guides/long-weekends-2027-catalonia/).",
      "The 2027 long weekends of the other regions, or of the whole of Spain, with each region's BOE holidays, are in [2027 long weekends in Spain](/en/holidays/2027/long-weekends/); this page covers Catalonia only.",
    ],

    efficiencyTitle: "Which days of leave go furthest",
    efficiencyCaption: "What each day of leave buys",
    efficiencyHeaders: ["Leave used", "Days to book", "Consecutive days off"],
    efficiencyNone: efficiencyLabels.en.none,
    efficiencyDays: efficiencyLabels.en.day,
    efficiencyResult: efficiencyLabels.en.result,
    efficiencyNote:
      "CatalunyaInfo editorial calculations based on the official calendar, assuming a Monday-to-Friday week. They are not a substitute for your employer's working calendar or collective agreement, and booking a day of leave is not the same as having it approved.",

    barcelonaTitle: "Barcelona public holidays 2027: the two local days",
    barcelona: [
      "The twelve Catalonia-wide dates are not the whole calendar: every municipality adds two local holidays. Barcelona has officially approved its two, so the city has fourteen public (bank) holidays in 2027.",
      "Both fall on a Monday or a Friday, creating natural three-day weekends for many Monday-to-Friday workers.",
      "If you work elsewhere in Catalonia, check the two local holidays set by that municipality in [local holidays in Catalonia](/en/guides/local-holidays-catalonia/). We do not guess at them.",
    ],

    aranTitle: "The Aran exception",
    aran: [
      "The calendar works differently in Aran. **29 March**, Easter Monday, is **replaced** by **17 June**, the Festa d'Aran, which falls on a Thursday in 2027.",
      "It is a substitution, not an extra holiday. Some of the combinations above therefore do not apply in the same way there.",
    ],

    easterTitle: "Easter 2027 in Catalonia: which days are holidays",
    easterIntro:
      "Over [Easter 2027](/en/guides/easter-2027-catalonia/), Good Friday and Easter Monday are public holidays in Catalonia, so with the weekend they make four days off in a row. Maundy Thursday, a holiday in most of Spain, is a working day here. Whit Monday (Pasqua Granada), seven weeks later, is only a local holiday in the towns that choose it, such as Barcelona.",
    easterHeaders: ["Date", "Day", "What it is", "Public holiday?"],
    easterNames: { maundy: "Maundy Thursday", sunday: "Easter Sunday" },
    easterStatus: {
      maundy: "Not in Catalonia (it is in most of Spain)",
      holiday: "Yes, across Catalonia",
      exceptAran: "Yes, across Catalonia except Aran",
      sunday: "Sunday",
      barcelona: "Local holiday in Barcelona, not Catalonia-wide",
    },
    easterSchool:
      "School Easter holidays run from {from} to {to}, both included (Order EDF/66/2026): the whole year is in the [Catalonia school calendar 2026-2027](/en/guides/catalonia-school-calendar/).",
    easterClockChange:
      "Easter Sunday is also the night the [clocks change in Spain](/en/guides/clock-change-spain/): at 02:00 they go forward to 03:00, so you lose an hour in the middle of the long weekend.",
    easterGuide:
      "Shops, the metro, the local holidays next to Easter and the long weekends are in [Easter 2027 in Catalonia](/en/guides/easter-2027-catalonia/). Carnival moves with Easter too: in 2027 it runs from Thursday 4 to Wednesday 10 February and is not a public holiday in Catalonia, though some towns make it a local one: [Carnival 2027 in Catalonia](/en/traditions/carnival-catalonia/).",

    localTitle: "Local holidays 2027 in the largest towns",
    local: [
      "On top of the twelve, each town has two local holidays, set by an order of the Catalan labour department on the town councils' proposals. The 2027 order is not out yet: on {asOf} the Catalan government's open data had none. The 2026 one was published in the DOGC on 17 December 2025 (Order EMT/208/2025).",
      "Meanwhile, {approved} town councils have already approved their two days for 2027, as they publish themselves. The table has Catalonia's {shown} largest towns: those that have approved theirs and those whose decision we have not found yet, with the 2026 days alongside.",
      "Each town's 2026 local holidays are in [local holidays in Catalonia](/en/guides/local-holidays-catalonia/). We will add the 2027 ones from the order when it appears.",
    ],
    localTableCaption: "2027 local holidays in Catalonia's largest towns",
    localTableHeaders: ["Town", "Local holidays 2027", "In 2026"],
    localNotYet: "No council decision found yet",
    localTableNote:
      "2027 days approved by each town council and read on its website, its e-office or the provincial gazette: they await the DOGC order, which is what makes them official. Each town's source is on its page. The 2026 days are from Order EMT/208/2025.",
    localFeeds:
      "To have them on your phone, each town page has an \"Add to your calendar\" box: a subscription for Google Calendar, Apple Calendar or Outlook with the town's confirmed holidays, Catalonia's and its two local days, which updates itself and will pick up the 2027 local days when the order is out. For example, {example}.",
    calendarTowns:
      "This file does not update and has no local holidays. For your own town's holidays, with its two local days and kept up to date, subscribe to the calendar on its page: see [local holidays in 2027]({link}).",

    year2026Title: "Catalonia public holidays 2026",
    year2026Intro:
      "2026 also has twelve Catalonia-wide holidays, set by Order EMT/66/2025. The last ones of the year are {last}. {dec7}, on the other hand, is not a public holiday in Catalonia, only a local holiday in some towns.",
    year2026Note:
      "Source: Order EMT/66/2025 of 30 April (DOGC, 6 May 2025). In Aran, 26 December is replaced by 17 June (Festa d'Aran). Barcelona's 2026 local holidays are {bcn}.",

    schoolLine:
      "If you have school-age children, school holidays do not line up with these dates: see the [Catalonia school calendar 2026-2027](/en/guides/catalonia-school-calendar/).",

    calendarTitle: "Add the holidays to your calendar",
    calendarIntro:
      "The file contains only the **twelve official Catalonia-wide holidays**. It does not include local holidays or the suggested days of leave: those are editorial recommendations, not public holidays.",
    calendarDownload: "Download the holidays (.ics)",
    calendarFilename: "catalonia-public-holidays-2027",
    calendarNote: "Dates transcribed from Order EMT/52/2026, checked against the BOE of 13 October and, on 27 November 2026, against the Catalan labour department's calendar.",

    closingTitle: "Save this guide",
    closing: [
      "We will keep this page at the same address and update it if anything official changes, or once the local calendars are complete. There will be no new URL to find next year.",
    ],

    weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
};
