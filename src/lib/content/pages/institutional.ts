import type { Block } from "@/lib/content/blocks";
import type { Locale } from "@/lib/i18n/config";
import { LOCALES } from "@/lib/i18n/config";
import { legalPath, sectionPath } from "@/lib/i18n/routes";
import { SITE } from "@/lib/site";
import { section, sectionEntryPath, type PageCopy, type PageSpec } from "./types";

/**
 * About and contact.
 *
 * The about page claims no size and invents no masthead. It names the one
 * person behind the project (the owner's own text and links, given on
 * 5 Nov 2026: OWNER below) and otherwise describes the project and the method,
 * both of which are true and checkable.
 */

/** The site's founder, as the owner described themself (5 Nov 2026). */
export const OWNER = {
  name: "Martí Aguilera",
  links: {
    portfolio: "https://martiaguilera.vercel.app/",
    github: "https://github.com/martiaaguilera",
    linkedin: "https://www.linkedin.com/in/martiaaguilera/",
  },
} as const;

const OWNER_LINKS = `[martiaguilera.vercel.app](${OWNER.links.portfolio}) · [GitHub](${OWNER.links.github}) · [LinkedIn](${OWNER.links.linkedin})`;

/* -------------------------------------------------------------------------- */
/* About                                                                      */
/* -------------------------------------------------------------------------- */

export interface AboutSection {
  heading: string;
  paragraphs: string[];
}

/**
 * The about page's copy, by section. Exported so the author page
 * (lib/content/author.ts) reuses these exact words instead of restating them:
 * it must say nothing about the founder or the method that this page does not.
 */
export interface AboutCopy {
  lead: string;
  /** The founder, in the owner's own words (5 Nov 2026), and his links. */
  who: AboutSection;
  what: AboutSection;
  /** The editorial method, linking the editorial policy and sources pages. */
  how: AboutSection;
  /** Where the figures come from and how they are kept fresh (1 Dec 2026, PLA-10K 0.7). */
  data: AboutSection;
  ai: AboutSection;
  funding: AboutSection;
  help: AboutSection;
}

export function aboutCopy(locale: Locale): AboutCopy {
  const editorial = legalPath("editorial-policy", locale);
  const sources = legalPath("sources", locale);
  const corrections = legalPath("corrections", locale);
  const contact = sectionPath("contact", locale);
  const privacy = legalPath("privacy", locale);

  const copy: Record<Locale, AboutCopy> = {
    ca: {
      lead: "CatalunyaInfo és un projecte editorial independent que respon una pregunta concreta: què necessites saber abans d'anar a un lloc de Catalunya. També cobreix la resta d'Espanya quan afecta qui hi viu o hi viatja: festius, vagues, calendaris, eleccions i calculadores de nòmina, prestacions i impostos amb les regles oficials.",
      who: {
        heading: "Qui hi ha al darrere",
        paragraphs: [
          `CatalunyaInfo és un projecte de **${OWNER.name}**. Estudia el Grau Superior de Desenvolupament d'Aplicacions Multiplataforma (DAM), després d'haver acabat el Grau Mitjà de Sistemes Microinformàtics i Xarxes (SMX), i vol continuar amb Enginyeria Informàtica per aprofundir en la informàtica i la programació.`,
          "És fundador i CEO de NuviaDev, una empresa que crea webs totalment personalitzades per a negocis locals i emprenedors, perquè destaquin a internet amb dissenys moderns, funcionals i fidels a la seva identitat.",
          "Li apassiona la tecnologia: aprendre contínuament i aplicar el que aprèn a projectes que tinguin un impacte real.",
          OWNER_LINKS,
        ],
      },
      what: {
        heading: "Què fem",
        paragraphs: [
          "Publiquem informació pràctica i verificada, sobretot de Catalunya, i de la resta d'Espanya quan afecta qui hi viu o hi viatja (festius, vagues, calendaris laborals i escolars, eleccions, calculadores de nòmina, atur, pensions i impostos, i dades oficials en directe com el preu de la llum): com arribar-hi, quan val la pena anar-hi, què cal tenir en compte i on consultar la font oficial. Tot en català, castellà i anglès, amb la mateixa informació als tres idiomes i no una traducció automàtica de mig contingut.",
          "No som una administració pública ni una oficina de turisme. Tampoc som un agregador: cada pàgina la escrivim nosaltres, citant d'on surt cada dada.",
        ],
      },
      how: {
        heading: "Com treballem",
        paragraphs: [
          "Tres regles ordenen tota la resta.",
          "**Si no ho podem verificar, no ho publiquem.** Preferim dir que no ho sabem abans que omplir un buit amb una suposició ben escrita.",
          "**La font oficial mana.** Enllacem sempre l'original, i quan una font diu una cosa i una altra en diu una altra, ho expliquem en comptes de triar en silenci.",
          "**Les dates caduquen.** Cada pàgina porta la data en què es va verificar, a la vista, perquè puguis jutjar tu mateix si encara és fiable.",
          `Els criteris complets són a la [política editorial](${editorial}) i a la pàgina de [fonts](${sources}).`,
        ],
      },
      data: {
        heading: "D'on surten les dades",
        paragraphs: [
          "**Normes i imports oficials.** Les regles de les calculadores i de les guies (salari mínim, cotitzacions, IPREM, impostos, permisos, festius) es llegeixen al butlletí oficial (el BOE, el DOGC i els butlletins de les altres comunitats) o a la web de l'organisme que les aplica (Agència Tributària, Seguretat Social, SEPE, Agència Tributària de Catalunya). Al codi del web, cada xifra es desa amb la cita, l'enllaç i el dia en què es va llegir, i cada calculadora ho mostra al costat del resultat, en el requadre «Font i mètode».",
          "**Dades obertes oficials.** Les estadístiques i les dades que canvien sovint es llegeixen directament de qui les publica: l'INE (IPC, salaris), Red Eléctrica (preu de la llum), el Ministeri per a la Transició Ecològica (carburants), l'Agència Catalana de l'Aigua (embassaments), i el portal de dades obertes de la Generalitat i el Ministeri de l'Interior (resultats electorals).",
          "**Dates que avisen.** Una dada que caduca (una vaga, un preu regulat, les regles d'un any) es desa amb una data de relectura. Més d'un centenar de proves automàtiques del web comproven aquestes dates i fallen quan toca tornar a llegir la font, fins que algú l'ha rellegida i ha actualitzat la pàgina.",
          "**Contrast amb els càlculs oficials.** Quan l'organisme publica exemples resolts o el seu propi algoritme de càlcul (l'Agència Tributària, l'Agència Tributària de Catalunya, la Comunitat de Madrid), les calculadores es comproven amb aquests casos.",
        ],
      },
      ai: {
        heading: "Intel·ligència artificial, dit clar",
        paragraphs: [
          "Bona part del text i del codi d'aquest web la redacten assistents d'IA, amb les regles de la política editorial: cada dada variable es llegeix a la font oficial i es publica amb l'enllaç i la data de lectura. La IA no és mai la font d'una dada, i la responsabilitat editorial és del fundador.",
          "Abans de publicar-se, els canvis de text i de codi han de passar les proves automàtiques del web (dates de relectura, xifres que han de coincidir entre pàgines, enllaços i marcatge de dades), i la majoria els torna a llegir un segon assistent d'IA, que comprova de nou les fonts i el text. El fundador fixa les regles i les prioritats.",
          "Les dades en directe (preu de la llum, carburants, embassaments, avisos de Rodalies) es llegeixen automàticament de les fonts oficials i es mostren amb l'hora de lectura. Les imatges generades s'identifiquen sempre al peu de la imatge, i mai no les presentem com si fossin fotografies reals d'un lloc concret.",
        ],
      },
      funding: {
        heading: "Com ens financem",
        paragraphs: [
          "El web no té enllaços d'afiliació ni continguts patrocinats.",
          `Des del 24 de novembre del 2026 es finança amb anuncis servits per Google (AdSense). Van identificats com a publicitat i separats del text, els tria Google i no canvien què publiquem ni què recomanem. Com funcionen les galetes i el consentiment s'explica a la [política de privadesa](${privacy}).`,
        ],
      },
      help: {
        heading: "Ajuda'ns a fer-ho millor",
        paragraphs: [
          `Si trobes un error, [avisa'ns](${corrections}): és la manera més ràpida d'arreglar-ho. Si vols proposar-nos alguna cosa o simplement dir-nos què hi trobes a faltar, el [formulari de contacte](${contact}) va directe a la redacció.`,
        ],
      },
    },
    es: {
      lead: "CatalunyaInfo es un proyecto editorial independiente que responde a una pregunta concreta: qué necesitas saber antes de ir a un lugar de Cataluña. También cubre el resto de España cuando afecta a quien vive o viaja allí: festivos, huelgas, calendarios, elecciones y calculadoras de nóminas, prestaciones e impuestos con las reglas oficiales.",
      who: {
        heading: "Quién está detrás",
        paragraphs: [
          `CatalunyaInfo es un proyecto de **${OWNER.name}**. Estudia el Grado Superior en Desarrollo de Aplicaciones Multiplataforma (DAM), tras completar el Grado Medio en Sistemas Microinformáticos y Redes (SMX), y quiere cursar Ingeniería Informática para profundizar en la informática y la programación.`,
          "Es fundador y CEO de NuviaDev, una empresa que crea sitios web totalmente personalizados para negocios locales y emprendedores, para ayudarles a destacar en internet con diseños modernos, funcionales y alineados con su identidad.",
          "Le apasiona la tecnología: aprender siempre y aplicar lo que aprende en proyectos que marquen una diferencia en el mundo real.",
          OWNER_LINKS,
        ],
      },
      what: {
        heading: "Qué hacemos",
        paragraphs: [
          "Publicamos información práctica y verificada, sobre todo de Cataluña, y del resto de España cuando afecta a quien vive o viaja allí (festivos, huelgas, calendarios laborales y escolares, elecciones, calculadoras de nómina, paro, pensiones e impuestos, y datos oficiales en directo como el precio de la luz): cómo llegar, cuándo merece la pena ir, qué conviene tener en cuenta y dónde consultar la fuente oficial. Todo en catalán, castellano e inglés, con la misma información en los tres idiomas y no una traducción automática de medio contenido.",
          "No somos una administración pública ni una oficina de turismo. Tampoco un agregador: cada página la escribimos nosotros, citando de dónde sale cada dato.",
        ],
      },
      how: {
        heading: "Cómo trabajamos",
        paragraphs: [
          "Tres reglas ordenan todo lo demás.",
          "**Si no podemos verificarlo, no lo publicamos.** Preferimos decir que no lo sabemos antes que rellenar un hueco con una suposición bien escrita.",
          "**La fuente oficial manda.** Enlazamos siempre el original, y cuando una fuente dice una cosa y otra dice otra, lo explicamos en lugar de elegir en silencio.",
          "**Los datos caducan.** Cada página lleva a la vista la fecha en que se verificó, para que puedas juzgar por ti mismo si sigue siendo fiable.",
          `Los criterios completos están en la [política editorial](${editorial}) y en la página de [fuentes](${sources}).`,
        ],
      },
      data: {
        heading: "De dónde salen los datos",
        paragraphs: [
          "**Normas e importes oficiales.** Las reglas de las calculadoras y de las guías (salario mínimo, cotizaciones, IPREM, impuestos, permisos, festivos) se leen en el boletín oficial (el BOE, el DOGC y los boletines de las demás comunidades) o en la web del organismo que las aplica (Agencia Tributaria, Seguridad Social, SEPE, Agència Tributària de Catalunya). En el código del sitio, cada cifra se guarda con su cita, su enlace y el día en que se leyó, y cada calculadora lo muestra junto al resultado, en el recuadro «Fuente y método».",
          "**Datos abiertos oficiales.** Las estadísticas y los datos que cambian a menudo se leen directamente de quien los publica: el INE (IPC, salarios), Red Eléctrica (precio de la luz), el Ministerio para la Transición Ecológica (carburantes), la Agència Catalana de l'Aigua (embalses), y el portal de datos abiertos de la Generalitat y el Ministerio del Interior (resultados electorales).",
          "**Fechas que avisan.** Un dato que caduca (una huelga, un precio regulado, las reglas de un año) se guarda con una fecha de relectura. Más de un centenar de pruebas automáticas del sitio comprueban esas fechas y fallan cuando toca volver a leer la fuente, hasta que alguien la ha releído y ha actualizado la página.",
          "**Contraste con los cálculos oficiales.** Cuando el organismo publica ejemplos resueltos o su propio algoritmo de cálculo (la Agencia Tributaria, la Agència Tributària de Catalunya, la Comunidad de Madrid), las calculadoras se comprueban con esos casos.",
        ],
      },
      ai: {
        heading: "Inteligencia artificial, dicho claro",
        paragraphs: [
          "Gran parte del texto y del código de este sitio lo redactan asistentes de IA, con las reglas de la política editorial: cada dato variable se lee en la fuente oficial y se publica con su enlace y la fecha de lectura. La IA nunca es la fuente de un dato, y la responsabilidad editorial es del fundador.",
          "Antes de publicarse, los cambios de texto y de código tienen que pasar las pruebas automáticas del sitio (fechas de relectura, cifras que deben coincidir entre páginas, enlaces y marcado de datos), y la mayoría los vuelve a leer un segundo asistente de IA, que comprueba de nuevo las fuentes y el texto. El fundador fija las reglas y las prioridades.",
          "Los datos en directo (precio de la luz, carburantes, embalses, avisos de Rodalies) se leen automáticamente de las fuentes oficiales y se muestran con la hora de lectura. Las imágenes generadas se identifican siempre al pie de la imagen, y nunca las presentamos como fotografías reales de un lugar concreto.",
        ],
      },
      funding: {
        heading: "Cómo nos financiamos",
        paragraphs: [
          "El sitio no tiene enlaces de afiliación ni contenidos patrocinados.",
          `Desde el 24 de noviembre de 2026 se financia con anuncios servidos por Google (AdSense). Van identificados como publicidad y separados del texto, los elige Google y no cambian lo que publicamos ni lo que recomendamos. Cómo funcionan las cookies y el consentimiento se explica en la [política de privacidad](${privacy}).`,
        ],
      },
      help: {
        heading: "Ayúdanos a hacerlo mejor",
        paragraphs: [
          `Si encuentras un error, [avísanos](${corrections}): es la forma más rápida de arreglarlo. Si quieres proponernos algo o simplemente decirnos qué echas en falta, el [formulario de contacto](${contact}) va directo a la redacción.`,
        ],
      },
    },
    en: {
      lead: "CatalunyaInfo is an independent editorial project answering one question: what you need to know before going somewhere in Catalonia. It also covers the rest of Spain where it affects people who live or travel there: holidays, strikes, calendars, elections, and pay, benefit and tax calculators built on the official rules.",
      who: {
        heading: "Who is behind it",
        paragraphs: [
          `CatalunyaInfo is a project by **${OWNER.name}**. Martí is studying for the Higher Vocational Diploma in Multiplatform Application Development (DAM), having completed the Intermediate Diploma in Microcomputer Systems and Networks (SMX), and plans to go on to a degree in Computer Engineering.`,
          "Martí is the founder and CEO of NuviaDev, a company that builds fully custom websites for local businesses and entrepreneurs, helping them stand out online with modern, functional designs true to their identity.",
          "Passionate about technology, Martí is always looking for new things to learn and for projects that make a real-world difference.",
          OWNER_LINKS,
        ],
      },
      what: {
        heading: "What we do",
        paragraphs: [
          "We publish practical, verified information, mostly about Catalonia, and about the rest of Spain where it affects people who live or travel there (holidays, strikes, work and school calendars, elections, calculators for pay, unemployment, pensions and taxes, and live official data such as the electricity price): how to get there, when it is worth going, what to bear in mind, and where to check the official source. All of it in Catalan, Spanish and English, with the same information in each language rather than a machine translation of half the content.",
          "We are not a public authority or a tourist board, and we are not an aggregator: every page is written here, citing where each fact came from.",
        ],
      },
      how: {
        heading: "How we work",
        paragraphs: [
          "Three rules order everything else.",
          "**If we cannot verify it, we do not publish it.** Saying we don't know beats filling a gap with a well-written guess.",
          "**The official source prevails.** We always link the original, and where two sources disagree we explain the discrepancy instead of quietly picking one.",
          "**Facts go stale.** Every page carries its verification date in plain sight, so you can judge for yourself whether it still holds.",
          `The full criteria are in our [editorial policy](${editorial}) and on the [sources page](${sources}).`,
        ],
      },
      data: {
        heading: "Where the data comes from",
        paragraphs: [
          "**Official rules and amounts.** The rules behind the calculators and guides (minimum wage, contributions, IPREM, taxes, leave, holidays) are read in the official bulletin (the BOE, the DOGC and the other regions' bulletins) or on the website of the body that applies them (Tax Agency, Social Security, SEPE, Catalan Tax Agency). In the site's code, every figure is stored with its citation, its link and the day it was read, and every calculator shows this next to the result, in the \"Source and method\" box.",
          "**Official open data.** Statistics and data that change often are read straight from whoever publishes them: the INE (CPI, wages), Red Eléctrica (electricity price), the Ministry for the Ecological Transition (fuel), the Catalan Water Agency (reservoirs), and the Government of Catalonia's open-data portal and the Interior Ministry (election results).",
          "**Dates that raise an alarm.** A fact that expires (a strike, a regulated price, a year's rules) is stored with a re-read date. More than a hundred automated tests on the site check those dates and fail when the source is due to be read again, until someone has re-read it and updated the page.",
          "**Checked against official calculations.** Where the authority publishes worked examples or its own calculation algorithm (the Tax Agency, the Catalan Tax Agency, the Madrid regional government), the calculators are checked against those cases.",
        ],
      },
      ai: {
        heading: "Artificial intelligence, plainly",
        paragraphs: [
          "Much of the text and code on this site is drafted by AI assistants, working to the rules of the editorial policy: every variable fact is read in the official source and published with its link and the date it was read. AI is never the source of a fact, and editorial responsibility lies with the founder.",
          "Before going live, changes to text and code have to pass the site's automated tests (re-read dates, figures that must match across pages, links and structured data), and most are read again by a second AI assistant, which re-checks the sources and the wording. The founder sets the rules and the priorities.",
          "Live data (electricity price, fuel, reservoirs, Rodalies notices) is read automatically from the official sources and shown with the time it was read. Generated images are always labelled in the caption, and we never present them as real photographs of a specific place.",
        ],
      },
      funding: {
        heading: "How we are funded",
        paragraphs: [
          "The site carries no affiliate links and no sponsored content.",
          `Since 24 November 2026 it has been funded by ads served by Google (AdSense). They are labelled as advertising and kept apart from the text; Google chooses them, and they do not change what we publish or recommend. How the cookies and consent work is explained in the [privacy policy](${privacy}).`,
        ],
      },
      help: {
        heading: "Help us do it better",
        paragraphs: [
          `Found an error? [Tell us](${corrections}) — it is the fastest way to get it fixed. To suggest something, or simply say what is missing, the [contact form](${contact}) goes straight to the desk.`,
        ],
      },
    },
  };

  return copy[locale];
}

function aboutBlocks(locale: Locale): Block[] {
  const c = aboutCopy(locale);
  return [
    { type: "paragraph", lead: true, text: c.lead } as Block,
    ...[c.who, c.what, c.how, c.data, c.ai, c.funding, c.help].flatMap((s) => section(s.heading, ...s.paragraphs)),
  ];
}

const ABOUT_COPY: Record<Locale, Omit<PageCopy, "blocks">> = {
  ca: {
    title: "Qui som",
    seoTitle: "Qui som",
    seoDescription:
      "CatalunyaInfo: informació pràctica i verificada sobre Catalunya, i sobre la resta d'Espanya quan t'afecta, en català, castellà i anglès. Qui el fa i com treballem.",
    excerpt: "Un projecte editorial independent d'informació pràctica i verificada sobre Catalunya, i sobre la resta d'Espanya quan afecta qui hi viu o hi viatja.",
  },
  es: {
    title: "Quiénes somos",
    seoTitle: "Quiénes somos",
    seoDescription:
      "CatalunyaInfo: información práctica y verificada sobre Cataluña, y sobre el resto de España cuando te afecta, en catalán, castellano e inglés. Quién lo hace y cómo.",
    excerpt: "Un proyecto editorial independiente de información práctica y verificada sobre Cataluña, y sobre el resto de España cuando afecta a quien vive o viaja allí.",
  },
  en: {
    title: "About CatalunyaInfo",
    seoTitle: "About us",
    seoDescription:
      "CatalunyaInfo: practical, verified information about Catalonia, and the rest of Spain where it affects you, in Catalan, Spanish and English. Who makes it and how.",
    excerpt: "An independent editorial project publishing practical, verified information about Catalonia, and the rest of Spain where it affects people who live or travel there.",
  },
};

export const ABOUT: PageSpec = {
  key: "page-about",
  path: sectionEntryPath("about"),
  verifiedAt: "2026-12-01",
  copy: Object.fromEntries(
    LOCALES.map((locale) => [locale, { ...ABOUT_COPY[locale], blocks: aboutBlocks(locale) }]),
  ) as Record<Locale, PageCopy>,
};

/* -------------------------------------------------------------------------- */
/* Contact                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * "What we cannot handle", checked 11 Nov 2026 (curl + grep): LOREG art. 27.3
 * (www.boe.es/buscar/act.php?id=BOE-A-1985-11672): "Los designados Presidente
 * y Vocal de las Mesas electorales disponen de un plazo de siete días para
 * alegar ante la Junta Electoral de Zona causa justificada"; 112.gencat.cat
 * ("112 emergències", the Generalitat's emergency number page).
 */
function contactBlocks(locale: Locale): Block[] {
  const corrections = legalPath("corrections", locale);
  const privacy = legalPath("privacy", locale);
  const about = sectionPath("about", locale);
  const editorial = legalPath("editorial-policy", locale);

  const copy: Record<Locale, Block[]> = {
    ca: [
      {
        type: "paragraph",
        lead: true,
        text: "Escriu-nos. Llegim tots els missatges i responem els que necessiten resposta.",
      } as Block,
      {
        type: "keyFacts",
        title: "En què et podem ajudar",
        items: [
          { label: "Un error en una pàgina", value: "És el missatge que més agraïm" },
          { label: "Proposar contingut", value: "Digues-nos què hi trobes a faltar" },
          { label: "Premsa", value: "Consultes de mitjans i ús de continguts" },
          { label: "Protecció de dades", value: "Exercici de drets i privadesa" },
          { label: "Temps de resposta", value: "Objectiu: 72 hores" },
          { label: "Correu directe", value: SITE.contactEmail },
        ],
      } as Block,
      { type: "contactForm" } as Block,
      ...section(
        "Qui llegeix els missatges",
        `Arriben a la bústia del fundador, ${OWNER.name}, que respon del web. Qui el fa, d'on surten les dades i com es fa servir la intel·ligència artificial ho expliquen [qui som](${about}) i la [política editorial](${editorial}).`,
      ),
      ...section(
        "Si ens avises d'un error",
        `Inclou-hi l'adreça de la pàgina, quina frase o dada és incorrecta i, si el tens, l'enllaç a la font correcta. Amb això ho podem verificar i corregir el mateix dia. El procediment complet és a la pàgina de [correccions](${corrections}).`,
      ),
      ...section(
        "Què no cal que ens enviïs",
        "No ens enviïs dades personals de tercers, ni documentació sensible, ni contrasenyes. Per respondre't només necessitem el teu nom i el teu correu.",
        "Tampoc acceptem propostes de publicació de contingut patrocinat, intercanvis d'enllaços ni articles escrits per tercers amb enllaços inserits: no en publiquem.",
        "Tampoc venem espais publicitaris directament: la publicitat del web la serveix Google (AdSense), i els anuncis no els triem nosaltres.",
      ),
      ...section(
        "Per a què no som el canal",
        "No som una administració pública ni l'operador de cap servei. No podem tramitar sol·licituds, excuses de mesa electoral ni queixes sobre un tren, una escola o un hospital: les ha de rebre l'organisme responsable. Una excusa de mesa, per exemple, es presenta a la Junta Electoral de Zona en el termini de set dies (article 27.3 de la LOREG).",
        "En una emergència, truca al **112**.",
      ),
      ...section(
        "Què fem amb el que ens escrius",
        `Fem servir el teu nom i el teu correu únicament per respondre't, i conservem el missatge un màxim de 24 mesos des de l'última comunicació. Pots demanar-ne la supressió quan vulguis. Tots els detalls són a la [política de privadesa](${privacy}).`,
      ),
    ],
    es: [
      {
        type: "paragraph",
        lead: true,
        text: "Escríbenos. Leemos todos los mensajes y respondemos los que necesitan respuesta.",
      } as Block,
      {
        type: "keyFacts",
        title: "En qué podemos ayudarte",
        items: [
          { label: "Un error en una página", value: "Es el mensaje que más agradecemos" },
          { label: "Proponer contenido", value: "Dinos qué echas en falta" },
          { label: "Prensa", value: "Consultas de medios y uso de contenidos" },
          { label: "Protección de datos", value: "Ejercicio de derechos y privacidad" },
          { label: "Tiempo de respuesta", value: "Objetivo: 72 horas" },
          { label: "Correo directo", value: SITE.contactEmail },
        ],
      } as Block,
      { type: "contactForm" } as Block,
      ...section(
        "Quién lee los mensajes",
        `Llegan al buzón del fundador, ${OWNER.name}, que responde del sitio. Quién lo hace, de dónde salen los datos y cómo se usa la inteligencia artificial lo explican [quiénes somos](${about}) y la [política editorial](${editorial}).`,
      ),
      ...section(
        "Si nos avisas de un error",
        `Incluye la dirección de la página, qué frase o dato es incorrecto y, si lo tienes, el enlace a la fuente correcta. Con eso podemos verificarlo y corregirlo el mismo día. El procedimiento completo está en la página de [correcciones](${corrections}).`,
      ),
      ...section(
        "Qué no hace falta que nos envíes",
        "No nos envíes datos personales de terceros, ni documentación sensible, ni contraseñas. Para responderte solo necesitamos tu nombre y tu correo.",
        "Tampoco aceptamos propuestas de contenido patrocinado, intercambios de enlaces ni artículos escritos por terceros con enlaces insertados: no los publicamos.",
        "Tampoco vendemos espacios publicitarios directamente: la publicidad del sitio la sirve Google (AdSense), y los anuncios no los elegimos nosotros.",
      ),
      ...section(
        "Para qué no somos el canal",
        "No somos una administración pública ni el operador de ningún servicio. No podemos tramitar solicitudes, excusas de mesa electoral ni quejas sobre un tren, un colegio o un hospital: tiene que recibirlas el organismo responsable. Una excusa de mesa, por ejemplo, se presenta ante la Junta Electoral de Zona en el plazo de siete días (artículo 27.3 de la LOREG).",
        "En una emergencia, llama al **112**.",
      ),
      ...section(
        "Qué hacemos con lo que nos escribes",
        `Usamos tu nombre y tu correo únicamente para responderte, y conservamos el mensaje un máximo de 24 meses desde la última comunicación. Puedes pedir su supresión cuando quieras. Todos los detalles están en la [política de privacidad](${privacy}).`,
      ),
    ],
    en: [
      {
        type: "paragraph",
        lead: true,
        text: "Write to us. We read every message and answer the ones that need an answer.",
      } as Block,
      {
        type: "keyFacts",
        title: "What we can help with",
        items: [
          { label: "An error on a page", value: "The message we appreciate most" },
          { label: "Suggesting content", value: "Tell us what is missing" },
          { label: "Press", value: "Media enquiries and use of our content" },
          { label: "Data protection", value: "Exercising your rights, privacy" },
          { label: "Response time", value: "Target: 72 hours" },
          { label: "Direct email", value: SITE.contactEmail },
        ],
      } as Block,
      { type: "contactForm" } as Block,
      ...section(
        "Who reads your message",
        `Messages reach the inbox of the founder, ${OWNER.name}, who answers for the site. Who makes it, where the data comes from and how artificial intelligence is used are explained on the [about page](${about}) and in the [editorial policy](${editorial}).`,
      ),
      ...section(
        "If you are reporting an error",
        `Include the page address, which sentence or figure is wrong and, if you have it, a link to the correct source. That lets us verify and fix it the same day. The full process is on the [corrections page](${corrections}).`,
      ),
      ...section(
        "What not to send",
        "Please do not send other people's personal data, sensitive documents, or passwords. To reply we only need your name and your email address.",
        "We also do not accept sponsored content, link exchanges, or third-party articles with links embedded: we do not publish them.",
        "Nor do we sell ad space directly: the site's advertising is served by Google (AdSense), and we do not choose the ads.",
      ),
      ...section(
        "What we cannot handle",
        "We are not a public authority and we do not run any service. We cannot process applications, polling-station excuses, or complaints about a train, a school or a hospital: those must go to the body responsible. An excuse from polling-station duty, for example, goes to the local electoral board (Junta Electoral de Zona) within seven days (article 27.3 of Spain's electoral law, the LOREG).",
        "In an emergency, call **112**.",
      ),
      ...section(
        "What we do with your message",
        `We use your name and email solely to reply, and keep the message for at most 24 months from the last exchange. You can ask for it to be deleted at any time. Full details in the [privacy policy](${privacy}).`,
      ),
    ],
  };

  return copy[locale];
}

const CONTACT_COPY: Record<Locale, Omit<PageCopy, "blocks">> = {
  ca: {
    title: "Contacte",
    seoTitle: "Contacte",
    seoDescription:
      "Escriu a CatalunyaInfo: correccions, propostes de contingut, premsa i protecció de dades. Formulari directe i correu de contacte.",
    excerpt: "Formulari de contacte per a correccions, propostes, premsa i protecció de dades.",
  },
  es: {
    title: "Contacto",
    seoTitle: "Contacto",
    seoDescription:
      "Escribe a CatalunyaInfo: correcciones, propuestas de contenido, prensa y protección de datos. Formulario directo y correo de contacto.",
    excerpt: "Formulario de contacto para correcciones, propuestas, prensa y protección de datos.",
  },
  en: {
    title: "Contact",
    seoTitle: "Contact",
    seoDescription:
      "Write to CatalunyaInfo: corrections, content suggestions, press and data protection. Direct form and contact email.",
    excerpt: "Contact form for corrections, suggestions, press and data protection.",
  },
};

export const CONTACT: PageSpec = {
  key: "page-contact",
  path: sectionEntryPath("contact"),
  verifiedAt: "2026-12-01",
  copy: Object.fromEntries(
    LOCALES.map((locale) => [locale, { ...CONTACT_COPY[locale], blocks: contactBlocks(locale) }]),
  ) as Record<Locale, PageCopy>,
};
