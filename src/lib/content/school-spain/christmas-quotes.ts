import type { Locale } from "@/lib/i18n/config";

/**
 * The words behind each row of the hub's Christmas table (lot 36B, 3 Dec 2026):
 * for every community, Ceuta and Melilla, the sentence of its own order or
 * resolution that sets the Christmas days without class, copied as the text
 * prints it, with the document it is in and the day we read it.
 *
 * Read on 3 Dec 2026 (curl + pdftotext, each fragment found with grep in the
 * downloaded text), except La Rioja: web.larioja.org answers 403 to the
 * server (13 Nov and again 3 Dec), so its row keeps the 6 Nov 2026 reading of
 * the BOR text. Ceuta's calendar moved on the Ministry's site (the 6 Nov URL
 * answers 404; the Dirección Provincial's page now links
 * "26-070-01-calendario-escolar-26-27-v1-2.pdf", dated 27 Nov 2026): its
 * legend colours give the same days, and the month counts (14 school days in
 * December, 15 in January) are the ones read on 6 Nov.
 *
 * The dates of the table come from data.ts; these quotes only show where they
 * come from. A test checks that every community of the hub has one entry (one
 * per province where the provinces set the dates), each with an https link
 * and a read date.
 */

export interface ChristmasQuote {
  /** Andalucía: the province whose resolution this is. */
  where?: string;
  /** Fragments, word for word, in the language of the text (Catalonia's order is quoted in Catalan). */
  fragments: string[];
  /** The document the fragments are in (an official bulletin or the department's own file). */
  url: string;
  /** Day the fragments were checked against that document. */
  readAt: string;
  /** What the reader needs to join the fragments to the dates in the table: es, ca, en. */
  note?: Record<Locale, string>;
}

const READ = "2026-12-03";

const AN = "https://www.juntadeandalucia.es/educacion/portales/documents";

export const CHRISTMAS_QUOTES: Record<string, ChristmasQuote[]> = {
  andalucia: [
    {
      where: "Almería",
      fragments: [
        "Las vacaciones de Navidad comprenderán desde el día 24 de diciembre de 2026 hasta el día 6 de enero de 2027, ambos inclusive.",
        "27. En el curso escolar 2026/2027, se considerarán días no lectivos: a) 9 de octubre de 2026. b) 30 de octubre de 2026. c) 23 de diciembre de 2026",
      ],
      url: `${AN}/1183913/3343033/Resoluci%C3%B3n_calendario_escolar_26_27_Almer%C3%ADa%28F%29.pdf/fb0a8b29-7d79-13a6-dd6d-caf9340047ef?t=1780046260347`,
      readAt: READ,
    },
    {
      where: "Cádiz",
      fragments: ["Desde el 23 de diciembre de 2026 hasta el 8 de enero de 2027, ambos inclusive (vacaciones de Navidad"],
      url: `${AN}/1197071/0/Resoluci%C3%B3n%20calendario%20escolar%202026_2027.pdf/5c97e0d2-d79a-e80a-9433-d3f1e305f8fd?version=1.0`,
      readAt: READ,
    },
    {
      where: "Córdoba",
      fragments: ["Desde el 23 de diciembre de 2026 al 6 de enero de 2027, ambos inclusive.", "Días no lectivos provinciales para todos los niveles educativos: el 7 de enero de 2027"],
      url: `${AN}/1197067/4486666/Resoluci%C3%B3n%20Calendario%20Escolar%202026_2027%28F%29.pdf/92aee8f6-6e23-e2c8-0f0e-a118ecf2e271`,
      readAt: READ,
    },
    {
      where: "Granada",
      fragments: ["NAVIDAD: El periodo no lectivo de Navidad estará comprendido entre los días 23 de diciembre de 2026 y el 6 de enero de 2027, ambos inclusive."],
      url: `${AN}/1197087/4286700/Resoluci%C3%B3n%2027%20mayo%202026%20calendario%20escolar%20curso%202026-2027%20Granada%20-%20con%20anexos.pdf/f7a1efc3-e16c-b891-4179-8c29ab1288cf`,
      readAt: READ,
    },
    {
      where: "Huelva",
      fragments: ["Las vacaciones de Navidad comprenderán el período entre el 23 de diciembre de 2026 y el 7 de enero de 2027, ambos inclusive."],
      url: `${AN}/1197074/4609198/Resoluci%C3%B3n%20calendario%20Huelva%2026-27.pdf/4338f98f-b951-7f3a-7921-052dcc0a1ffb`,
      readAt: READ,
    },
    {
      where: "Málaga",
      fragments: ["NAVIDAD: El periodo no lectivo de Navidad estará comprendido entre los días 23 de diciembre de 2026 al 6 de enero de 2027, ambos inclusive."],
      url: `${AN}/2854624/4501041/RESOLUCION%20CALENDARIO%20ESCOLAR%202026_27%20MALAGA.pdf/6f0af8f4-b17b-3b67-2797-e53eb85376e9`,
      readAt: READ,
    },
    {
      where: "Sevilla",
      fragments: [
        "Desde el 24 de diciembre de 2026 al 7 de enero de 2027, ambos inclusive.",
        "a excepción del primer ciclo de Educación Infantil, el 8 de enero de 2027",
      ],
      url: `${AN}/1176698/3340178/RESOL%20CALEND%2026_27%28F%29.pdf/8c2fd440-3e04-a1c5-d497-2170af36e265?version=1.0`,
      readAt: READ,
      note: {
        es: "el 8 de enero es «día no lectivo provincial»",
        ca: "el 8 de gener és «día no lectivo provincial», dia sense classe a tota la província",
        en: "8 January is a «día no lectivo provincial», a day without class across the province",
      },
    },
  ],
  aragon: [
    {
      fragments: ["Navidad: comprenderán desde la finalización de las actividades lectivas de la mañana del martes 22 de diciembre de 2026 al miércoles 6 de enero de 2027, inclusive."],
      url: "https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?CMD=VEROBJ&MLKOB=1392479120808",
      readAt: READ,
    },
  ],
  asturias: [
    {
      fragments: ["Desde el 23 de diciembre de 2026 al 10 de enero de 2027 (ambos inclusive)."],
      url: "https://www.asturias.es/bopa/2026/06/01/2026-04361.pdf",
      readAt: READ,
    },
  ],
  baleares: [
    {
      fragments: ["Navidad: del 23 de diciembre de 2026 al 6 de enero de 2027, ambos incluidos."],
      url: "https://www.caib.es/eboibfront/pdf/es/2026/41/1216209",
      readAt: READ,
    },
  ],
  canarias: [
    {
      fragments: ["Debe decir: - “Navidad: del 23 de diciembre de 2026 al 8 de enero de 2027, ambos inclusive”."],
      url: "https://sede.gobiernodecanarias.org/boc/boc-a-2026-075-1240.pdf",
      readAt: READ,
      note: {
        es: "corrección de errores publicada en el BOC núm. 75, de 20 de abril de 2026",
        ca: "correcció d'errades publicada al BOC núm. 75, de 20 d'abril de 2026",
        en: "correction published in BOC no. 75, 20 April 2026",
      },
    },
  ],
  cantabria: [
    {
      fragments: [
        "— 23, 24, 28, 29, 30 y 31 de diciembre de 2026. — 4, 5, 7 y 8 de enero de 2027.",
        "Los días 1 y 6 de enero, 25 y 26 de marzo 2027, en caso de no ser declarados oficialmente festivos, serán días no lectivos.",
      ],
      url: "https://boc.cantabria.es/boces/verAnuncioAction.do?idAnuBlob=434226",
      readAt: READ,
      note: {
        es: "la orden da la lista de días no lectivos; el 25 de diciembre es festivo",
        ca: "l'ordre dona la llista de dies no lectius; el 25 de desembre és festiu",
        en: "the order lists the days without class; 25 December is a public holiday",
      },
    },
  ],
  "castilla-y-leon": [
    {
      fragments: ["Las vacaciones de Navidad se iniciarán al término de las actividades del martes 22 de diciembre de 2026. Las actividades lectivas comenzarán el lunes día 11 de enero de 2027."],
      url: "https://bocyl.jcyl.es/boletines/2026/05/28/pdf/BOCYL-D-28052026-101-28.pdf",
      readAt: READ,
    },
  ],
  "castilla-la-mancha": [
    {
      fragments: ["c) El descanso escolar entre el primer y el segundo trimestre comprenderá desde el día 23/12/2026 hasta el 08/01/2027, ambos inclusive."],
      url: "https://docm.jccm.es/docm/descargarArchivo.do?ruta=2026/06/03/pdf/2026_4106.pdf&tipo=rutaDocm",
      readAt: READ,
    },
  ],
  cataluna: [
    {
      fragments: ["Nadal: del 22 de desembre de 2026 al 7 de gener de 2027, ambdós inclosos."],
      url: "https://portaldogc.gencat.cat/utilsEADOP/PDF/9653/2147443.pdf",
      readAt: READ,
    },
  ],
  ceuta: [
    {
      fragments: ["Vacaciones Navidad", "Días de libre disposición"],
      url: "https://www.educacionfpydeportes.gob.es/dam/jcr:a9cf685a-32f4-480f-8878-c06cae54fc37/26-070-01-calendario-escolar-26-27-v1-2.pdf",
      readAt: READ,
      note: {
        es: "leyendas del calendario gráfico de la Dirección Provincial: el color de «Vacaciones Navidad» va del 23 de diciembre al 7 de enero, y el 8 de enero es «Días de libre disposición»",
        ca: "llegendes del calendari gràfic de la Direcció Provincial: el color de «Vacaciones Navidad» va del 23 de desembre al 7 de gener, i el 8 de gener és «Días de libre disposición»",
        en: "legends of the Provincial Directorate's graphic calendar: the «Vacaciones Navidad» colour runs from 23 December to 7 January, and 8 January is a «Días de libre disposición» day",
      },
    },
  ],
  "comunidad-valenciana": [
    {
      fragments: ["Vacaciones de Navidad: del 22 de diciembre de 2026 al 6 de enero de 2027, ambos inclusive."],
      url: "https://dogv.gva.es/datos/2026/06/18/pdf/2026_20810_es.pdf",
      readAt: READ,
    },
  ],
  extremadura: [
    {
      fragments: ["Navidad: Del 23 de diciembre de 2026 al 7 de enero de 2027 ambos inclusive."],
      url: "https://doe.juntaex.es/pdfs/doe/2026/1160o/26061567.pdf",
      readAt: READ,
    },
  ],
  galicia: [
    {
      fragments: ["Desde el día 22 de diciembre de 2026 hasta el día 7 de enero de 2027, ambos inclusive."],
      url: "https://www.xunta.gal/dog/Publicados/2026/20260615/AnuncioG0761-050626-0001_es.html",
      readAt: READ,
    },
  ],
  "la-rioja": [
    {
      fragments: ["a) Navidad: del 23 de diciembre de 2026 al 6 de enero de 2027, ambos inclusive."],
      url: "https://web.larioja.org/bor-portada/boranuncio?n=anu-576591",
      readAt: "2026-11-06",
    },
  ],
  madrid: [
    {
      fragments: [
        "Navidad. Comprenderán desde el día 23 de diciembre de 2026 hasta el día 6 de enero de 2027, ambos inclusive.",
        "Otros días no lectivos: Los siguientes días serán no lectivos para los centros educativos: — 7 y 8 de enero de 2027.",
      ],
      url: "https://www.bocm.es/boletin/CM_Orden_BOCM/2026/06/04/BOCM-20260604-13.PDF",
      readAt: READ,
    },
  ],
  melilla: [
    {
      fragments: ["De Navidad. Comprenderán desde el día 23 de diciembre de 2026 hasta el día 7 de enero de 2027, ambos inclusive.", "8 de enero. Día de libre disposición"],
      url: "https://www.educacionfpydeportes.gob.es/dam/jcr:97a96fff-bae7-4388-a5ec-bb6b7e564abc/resolucion-calendario-escolar-26-27.pdf",
      readAt: READ,
    },
  ],
  murcia: [
    {
      fragments: ["Vacaciones de Navidad | 24 de diciembre de 2026 | 6 de enero de 2027", "se establece como día no lectivo el 23 de diciembre de 2026"],
      url: "https://www.borm.es/services/anuncio/ano/2026/numero/2748/pdf?id=843430",
      readAt: READ,
      note: {
        es: "la primera, del cuadro del anexo I",
        ca: "la primera, del quadre de l'annex I",
        en: "the first from the table in annex I",
      },
    },
  ],
  navarra: [
    {
      fragments: ["Vacaciones de Navidad: del 23 de diciembre al 10 de enero, ambos inclusive."],
      url: "https://bon.navarra.es/es/anuncio/-/texto/2026/77/6",
      readAt: READ,
    },
  ],
  "pais-vasco": [
    {
      fragments: ["Las vacaciones de Navidad incluirán al menos el periodo comprendido entre el día 24 de diciembre de 2026 y el día 6 de enero del año 2027, incluido."],
      url: "https://www.euskadi.eus/contenidos/informacion/cee_organizacioncentros_calend/es_def/adjuntos/2026_2027/Resolucion-calendario-Primaria-2026_27-cast-.pdf",
      readAt: READ,
      note: {
        es: "es el mínimo: cada centro puede alargarlo en su calendario",
        ca: "és el mínim: cada centre el pot allargar al seu calendari",
        en: "a minimum: each school may lengthen it in its own calendar",
      },
    },
  ],
};

/** The earliest day a row's quotes were read (Andalucía: across its provinces). */
export function christmasReadAt(slug: string): string | undefined {
  const quotes = CHRISTMAS_QUOTES[slug];
  return quotes?.length ? quotes.map((q) => q.readAt).sort()[0] : undefined;
}
