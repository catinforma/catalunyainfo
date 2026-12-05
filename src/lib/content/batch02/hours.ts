import type { Block } from "@/lib/content/blocks";
import { shortDate, weekdayIndex, WEEKDAY_NAMES } from "@/lib/content/holidays/calendar";
import { caEl, dayMonthYear } from "@/lib/programmatic/holidays/format";
import { metroDay, type Close } from "@/lib/content/metro/tonight";
import type { Locale } from "@/lib/i18n/config";
import { hubPath as rodaliesHub } from "@/lib/programmatic/rodalies/paths";

import { ANNOUNCED_2026_27, TRANSPORT_DAYS, christmasTransportMention, operatorByKey, shortCell, type DayKey } from "./christmas-transport";
import { DAYS } from "./festive";
import { l2ClosureMention } from "./l2-closure";
import {
  b2Related,
  b2link,
  callout,
  faq,
  h2,
  lead,
  list,
  paras,
  table,
  verifiedLine,
  type B2Article,
  type B2Source,
} from "./shared";

/**
 * Barcelona metro, night bus, tram and Montjuïc funicular hours.
 *
 * Re-checked 28 Oct 2026 on TMB's hours page (CA and EN), tram.cat (FAQ and
 * lines) and TMB's 22 Oct 2026 Tots Sants release (buses only, no metro
 * change). TMB says: Mon-Thu and midweek holidays 5:00-24:00; Fridays and the
 * eves of midweek holidays 5:00-2:00; Saturday from 5:00 non-stop into
 * Sunday; Sunday until 24:00; all night on 23 June, 23 September and 31
 * December; 5:00-23:00 on 24 December. The earlier copy said the metro "opens
 * at 5:00 every day", which is wrong for Sunday: it never closed. Funicular
 * winter timetable 26 Oct 2026 - 28 Mar 2027 from the same TMB page. NitBus
 * hours from AMB (checked 12 Oct 2026); TMB's hours page says every NitBus
 * line except the N0 and N19 goes through Plaça de Catalunya.
 *
 * Left out: daytime bus hours (TMB publishes them stop by stop), FGC and
 * Rodalies first and last trains, Christmas 2026 and 5 January hours (not
 * announced), and the line count of the NitBus (not re-read today).
 *
 * Re-read 30 Oct 2026 on TMB's EN hours page: same rules, the funicular dates,
 * and one rule the page had left out: Mas Blau, Mercabarna and Parc Logístic
 * (L9 Sud) and ZAL | Riu Vell, Ecoparc, Port Comercial and La Factoria (L10
 * Sud) run 5:00-24:00 every day (23:00 on 24 December), so they do not stay
 * open until 2:00 on Fridays or all night on Saturdays. TMB still lists no
 * special hours for 5 January; none are printed. "Every 20 minutes on every
 * line" became "on most lines": AMB's airport lines N17 and N18 run every 15
 * minutes (see the airport guide).
 *
 * 3 Nov 2026 (CTR sweep): EN 1,628 impressions, 3 clicks in two weeks at
 * position 6.1; the largest query group is "is barcelona metro 24 hours" /
 * "does the metro run all night". The EN description now opens with that
 * question and answers it with TMB's all-night list (Saturdays, 23 June,
 * 23 September, 31 December); the title, already answer-first since 30 Oct,
 * is kept. No new facts.
 *
 * 24 Nov 2026 (position 8-20 push): two H2s in the searchers' words, "What time does
 * the metro open?" (the page answered it only in the FAQ; ES 38 impressions at 11.9,
 * EN 13 at 7.4) and "...close today?" (ES 25 + 8 at 8.8, EN 'today metro closing
 * time' 47 at 7.4). Facts unchanged. Re-read today on TMB's hours page
 * (https://www.tmb.cat/en/barcelona-transport/operating-hours-metro-bus, EN, CA and
 * ES): "From Monday to Thursday and midweek public holidays: From 05:00 to
 * midnight", "Fridays and the nights before public holidays: From 05:00 to 02:00",
 * "Saturdays: Start: at 5.00 hours; continuous service throughout Saturday to
 * Sunday night", "Sundays: Metro service ends at midnight", "The final time refers
 * to when the last train leaves the terminal station at each end of every metro
 * line", and the seven L9 Sud / L10 Sud stations "have the same opening times
 * everyday: from 5.00 to 24.00 hours". Read 24 Nov 2026. VERIFIED stays 2026-10-30:
 * the tram, NitBus and funicular were not re-read.
 *
 * 25 Nov 2026 (position 8-20 push, GSC 22-24 Nov: "horario metro barcelona sabado" 6 impressions at 15.8,
 * "a que hora cierra el metro entre semana" 3 at 10.7, "horari metro barcelona divendres" 3 at 11.3): two H2s,
 * "...entre semana" and "...los sábados", one sentence each. TMB's hours page re-read today in EN, ES and CA
 * (same rules and quotes as 24 Nov; ES: "De lunes a jueves y festivos intersemanales De 5.00 a 24.00 horas",
 * "Sábados Inicio: a las 5.00 horas; servicio continuo toda la noche del sábado al domingo", "Domingos Hasta las
 * 24.00 h"; funicular "Del 26/10/2026 al 28/03/2027" unchanged). Read 25 Nov 2026, 11:50 UTC. VERIFIED unchanged
 * (tram, NitBus not re-read).
 *
 * 27 Nov 2026 (English editions batch): TMB's EN hours page re-read
 * (https://www.tmb.cat/en/barcelona-transport/operating-hours-metro-bus):
 * "24 December From 05:00 to 23:00" and "31 December Continuous service
 * throughout New Year's Eve". The "Christmas and New Year" tip said only "has
 * run all night in recent years"; it now gives TMB's standing rule, and two
 * FAQs ask it the way people search ("…on Christmas Eve?", "…all night on New
 * Year's Eve?"). Tram hours for 24 Dec not repeated in them: tram.cat renders
 * its timetable by script and could not be re-read with curl today.
 *
 * 5 Nov 2026: the "Christmas and New Year" line now ends with one sentence
 * linking the new Christmas transport page (christmasTransportMention);
 * title and descriptions untouched. Goes out with `transport-nadal-links`.
 */

const VERIFIED = "2026-10-30";

const SOURCES: B2Source[] = [
  { name: "Metro opening hours", url: "https://www.tmb.cat/en/barcelona-transport/operating-hours-metro-bus", publisher: "TMB" },
  { name: "Horaris de metro, bus i funicular de Montjuïc", url: "https://www.tmb.cat/ca/transport-barcelona/horari-metro-bus", publisher: "TMB" },
  { name: "NitBus — line search", url: "https://www.ambmobilitat.cat/principales/busquedanitbus.aspx", publisher: "Àrea Metropolitana de Barcelona" },
  { name: "TRAM — lines and timetables", url: "https://tram.cat/ca/linies-i-horaris", publisher: "TRAM" },
  { name: "TRAM — preguntes freqüents (horaris)", url: "https://tram.cat/ca/faq", publisher: "TRAM" },
];

const META: Record<Locale, { path: string; title: string; seoTitle: string; seoDescription: string; excerpt: string }> = {
  ca: {
    path: "guies/horaris-metro-barcelona",
    title: "Horari del metro de Barcelona: a quina hora obre i tanca avui, divendres, dissabte i diumenge",
    // 1 Dec 2026 (worker 25B, PLA-10K 5.7/5.8; title of 28 Oct, window open): the queries are
    // "horari metro divendres" 19 at 8.4 and "a quina hora tanca el metro avui" 16 at 8.1 (GSC 4 Nov-1 Dec);
    // the results page gives the bare hours, so the title names today and Friday and the description adds
    // the night before a holiday. TMB re-read 1 Dec (EN page: "Fridays and the nights before public holidays
    // From 05:00 to 02:00"). Revert rule in docs/SEO_EXPERIMENTS.md (1 Dec, 25B).
    seoTitle: "Horari metro Barcelona: a quina hora tanca avui i divendres",
    seoDescription:
      "Tanca a les 24:00 de diumenge a dijous, a les 2:00 els divendres i vigílies de festiu, i el dissabte no tanca; obre a les 5:00. Avui, per dies i NitBus.",
    excerpt:
      "A quina hora obre i tanca el metro de Barcelona avui i cada dia, les nits que funciona sense parar, i com moure's quan tanca: NitBus, tramvia i funicular.",
  },
  es: {
    path: "guias/horarios-metro-barcelona",
    title: "Horario del metro de Barcelona: a qué hora abre y cierra hoy, viernes, sábado y domingo",
    // 1 Dec 2026 (worker 25B, PLA-10K 5.7/5.8; title of 28 Oct, window open): 0.1 % CTR at 10.5 on
    // "a que hora cierra el metro hoy" 154 at 8.9 and "hasta que hora hay metro hoy" 55 at 9.0. Google
    // already prints "5:00 a 24:00"; the title keeps the query words and promises what the page adds
    // (today's computed answer, the nights it does not close). TMB re-read 1 Dec (same rules as 24-25 Nov).
    seoTitle: "Metro Barcelona hoy: hasta qué hora hay y noches sin cierre",
    seoDescription:
      "Cierra a las 24:00 de domingo a jueves, a las 2:00 los viernes y vísperas de festivo, y el sábado no cierra; abre a las 5:00. Hoy, por días y NitBus.",
    excerpt:
      "A qué hora abre y cierra el metro de Barcelona hoy y cada día, las noches que funciona sin parar, y cómo moverse cuando cierra: NitBus, tranvía y funicular.",
  },
  en: {
    path: "guides/barcelona-metro-hours",
    title: "Barcelona metro hours: what time it closes tonight, and when it runs all night",
    // CTR sweep, 6 Nov 2026: the full timetable in the title got 0.1-0.7 % at
    // position 6; "today" is what the metroTonight block answers.
    seoTitle: "Barcelona metro hours today: last train and night buses",
    seoDescription:
      "Is the Barcelona metro 24 hours? Not every night: last metro midnight Sun-Thu, 2:00 Fridays; Saturdays it runs all night, as on 23 June, 23 Sept, 31 Dec.",
    excerpt:
      "When the Barcelona metro opens and closes each day, the nights it runs non-stop, and how to get around once it shuts: NitBus, tram and funicular.",
  },
};

type T = {
  lead: string;
  tableTitle: string;
  tableCaption: string;
  headers: string[];
  rows: string[][];
  tableNote: string;
  openTitle: string;
  open: string;
  todayTitle: string;
  today: string;
  fridayTitle: string;
  friday: string;
  saturdayTitle: string;
  saturday: string;
  weekdayTitle: string;
  weekday: string;
  sundayTitle: string;
  sunday: string;
  closeTitle: string;
  close: string;
  specialTitle: string;
  special: string[];
  nightTitle: string;
  night: string[];
  tramTitle: string;
  tramCaption: string;
  tramHeaders: string[];
  tramRows: string[][];
  tram: string;
  funicularTitle: string;
  funicular: string;
  tipsTitle: string;
  tips: string[];
  faq: { question: string; answer: string }[];
  note: string;
};

const COPY: Record<Locale, T> = {
  en: {
    lead: "The last Barcelona metro leaves at **midnight** from Sunday to Thursday and at **2:00** on Friday nights and the nights before midweek public holidays; on **Saturday it runs all night** into Sunday. It opens at **5:00** Monday to Saturday (on Sunday morning it is already running). When it is closed, the **NitBus** night buses take over.",
    tableTitle: "Barcelona metro hours by day",
    tableCaption: "Metro opening hours",
    headers: ["Day", "Opens", "Closes"],
    rows: [
      ["Monday to Thursday", "5:00", "Midnight (24:00)"],
      ["Friday", "5:00", "2:00 (early Saturday)"],
      ["Saturday", "5:00", "Runs all night"],
      ["Sunday", "Running since Saturday night", "Midnight (24:00)"],
      ["Public holiday Monday to Thursday", "5:00", "Midnight (24:00)"],
      ["Night before a midweek public holiday", "5:00", "2:00"],
      ["Mas Blau, Mercabarna, Parc Logístic (L9 Sud) and ZAL | Riu Vell, Ecoparc, Port Comercial, La Factoria (L10 Sud)", "5:00 (all week)", "Midnight, all week (23:00 on 24 December)"],
    ],
    tableNote: "From TMB's hours page, checked on 3 December 2026. The seven stations in the last row keep 5:00 to midnight all week: no 2:00 close on Fridays and no all-night Saturday.",
    openTitle: "What time does the Barcelona metro open?",
    open: "The Barcelona metro opens at **5:00** from Monday to Saturday. On **Sunday** it does not open at 5:00: it has been running non-stop since Saturday night, and it closes at midnight. The seven outer stations of L9 Sud and L10 Sud (Mas Blau, Mercabarna, Parc Logístic, ZAL | Riu Vell, Ecoparc, Port Comercial and La Factoria) also open at 5:00, every day of the week.",
    todayTitle: "What time does the metro close today?",
    today: "Tonight's closing time is in the box at the top of the page. The rule behind it: **midnight** from Sunday to Thursday (and on midweek public holidays), **2:00** on Fridays and the night before a midweek public holiday, and **no closing** on Saturday night. Those times are when the last train leaves the terminal station at each end of the line.",
    fridayTitle: "What time does the metro close on Fridays?",
    friday: "At **2:00** in the early hours of Saturday. The same 2:00 closing applies on the night before a public holiday that falls Monday to Friday.",
    saturdayTitle: "What time does the metro close on Saturdays?",
    saturday: "It does not close: the metro opens at **5:00** on Saturday and runs without a break until **midnight on Sunday**. The seven outer stations of L9 Sud and L10 Sud are the exception: 5:00 to midnight every day, Saturdays included.",
    weekdayTitle: "What time does the metro close on weekdays?",
    weekday: "At **midnight (24:00)** from Monday to Thursday and on public holidays that fall midweek; on Fridays and the night before a midweek public holiday it closes at 2:00. TMB's time is when the last train leaves the terminal station at each end of the line.",
    sundayTitle: "Metro hours on Sundays and public holidays",
    sunday: `On Sunday the metro does not open at 5:00, because it has been running non-stop since Saturday night; it closes at **midnight**. A public holiday from Monday to Thursday also runs from 5:00 to midnight, and the night before it the metro closes at 2:00. Barcelona's holidays, its two local ones included, are on [Barcelona public holidays](/en/holidays/barcelona/), and the Catalonia-wide dates in ${b2link("workCalendar", "en", "the Catalonia public holiday calendar")}.`,
    closeTitle: "What time is the last metro in Barcelona?",
    close: "The last trains leave the terminal stations at **midnight** from Sunday to Thursday and at **2:00** on Fridays and the nights before midweek holidays; on Saturday nights there is no last train. TMB's closing time is when the last train leaves the terminal station at each end of the line, so a station in the middle sees its last train later than that. If you are cutting it fine, aim for the earlier end of the line.",
    specialTitle: "Does the Barcelona metro run 24 hours?",
    special: [
      "**Every Saturday night**, from Saturday morning to Sunday at midnight without a break.",
      "**All night as well:** 23 June (Sant Joan), 23 September (La Mercè) and 31 December (New Year's Eve).",
      "**Early close:** on 24 December the metro runs from 5:00 to 23:00.",
      "TMB can change these at short notice: on Saturday 3 October 2026 it closed at midnight instead of running all night because of the weather, and during La Mercè it added extra all-night service. Check TMB's news before a big night.",
    ],
    nightTitle: "NitBus: Barcelona night buses after the metro closes",
    night: [
      "The AMB's **NitBus** network runs from about **22:30 to 6:00 every night of the year**, about every 20 minutes on most lines (the airport lines N17 and N18 run every 15). Every line except the N0 and N19 goes through **Plaça de Catalunya**, the network's hub.",
      `The Hola Barcelona travel card includes the NitBus. If you hold another pass, check its conditions before relying on it at night; what each pass costs and covers is in ${b2link("transport", "en", "Barcelona transport passes and prices")}.`,
    ],
    tramTitle: "Barcelona tram hours",
    tramCaption: "Tram (Trambaix and Trambesòs) hours",
    tramHeaders: ["Day", "Hours"],
    tramRows: [
      ["Monday to Thursday, Sundays and public holidays", "5:00 to midnight"],
      ["Fridays, Saturdays and nights before a holiday", "5:00 to 2:00"],
      ["Nights before 1 January, 24 June and 24 September", "From 5:00, all night"],
      ["24 December", "5:00 to 22:30"],
    ],
    tram: "Unlike the metro, the tram does **not** run all night on Saturdays: it stops at 2:00.",
    funicularTitle: "Montjuïc funicular hours",
    funicular: "The funicular from Paral·lel up Montjuïc is part of the metro network. From 26 October 2026 to 28 March 2027 it runs **7:30 to 20:00 on weekdays** and **9:00 to 20:00 on Saturdays, Sundays and holidays**; from 29 March 2027 it runs until 22:00.",
    tipsTitle: "Tips",
    tips: [
      "**Friday after midnight:** you have until about 2:00 on the metro; after that, NitBus.",
      "**Arriving late at the airport:** the airport metro follows the same hours; after it closes, use the NitBus.",
      `**Christmas and New Year:** TMB's standing timetable has the metro close early on 24 December (last trains at 23:00) and run all night on 31 December into New Year's Day; it confirms any other Christmas change in December. ${christmasTransportMention("en")}`,
      `**Strike days:** if a strike covers TMB, the metro runs the minimum service the Generalitat sets; see ${b2link("strikes", "en", "what runs on strike days")}.`,
      `**Rodalies:** if your trip continues by train, check [Rodalies disruptions today](${rodaliesHub("en")}) first.`,
    ],
    faq: [
      { question: "What time does the Barcelona metro close?", answer: "At midnight from Sunday to Thursday, at 2:00 on Fridays and the night before a midweek public holiday; on Saturdays it runs all night." },
      { question: "What time is the last metro in Barcelona?", answer: "The last trains leave the end stations at midnight from Sunday to Thursday and at 2:00 on Friday nights; stations in the middle of a line see them a little later. On Saturday nights the metro does not stop." },
      { question: "Does the Barcelona metro run 24 hours?", answer: "Only on Saturday nights and a few special nights: 23 June, 23 September and 31 December. Seven outer stations on L9 Sud and L10 Sud (Mas Blau, Mercabarna, Parc Logístic, ZAL | Riu Vell, Ecoparc, Port Comercial and La Factoria) keep 5:00 to midnight every day, Saturdays included." },
      { question: "How late does the Barcelona metro run on Saturday?", answer: "All night: it opens at 5:00 on Saturday and runs without a break until midnight on Sunday." },
      { question: "What time does the Barcelona metro open?", answer: "At 5:00 Monday to Saturday. On Sunday it is already running, because it ran all through Saturday night." },
      { question: "What time does the metro close on Sundays?", answer: "At midnight." },
      { question: "What are the Barcelona tram hours?", answer: "5:00 to midnight Monday to Thursday, Sundays and holidays; 5:00 to 2:00 on Fridays, Saturdays and nights before a holiday." },
      { question: "How do I get around Barcelona at night?", answer: "On the NitBus: from about 22:30 to 6:00 every night, about every 20 minutes on most lines, almost every line through Plaça de Catalunya." },
      { question: "What time does the Barcelona metro close on Christmas Eve?", answer: "Earlier than usual: on 24 December the metro runs from 5:00 to 23:00, the time the last trains leave the end stations." },
      { question: "Does the Barcelona metro run all night on New Year's Eve?", answer: "Yes. TMB runs the metro non-stop through the night of 31 December into 1 January, so you can get home after the midnight celebrations without a night bus." },
    ],
    note: "Special-night hours change from year to year: check TMB before a big night out.",
  },
  es: {
    lead: "El metro de Barcelona abre a las **5:00** de lunes a sábado y cierra a **medianoche (24:00)** de domingo a jueves y a las **2:00** las noches del viernes y las vísperas de festivo entre semana. La noche del **sábado funciona sin parar** hasta el domingo, así que el domingo por la mañana ya está abierto. Cuando cierra, toman el relevo los autobuses nocturnos **NitBus**.",
    tableTitle: "Horario del metro de Barcelona por días",
    tableCaption: "Horario del metro",
    headers: ["Día", "Abre", "Cierra"],
    rows: [
      ["De lunes a jueves", "5:00", "24:00 (medianoche)"],
      ["Viernes", "5:00", "2:00 (madrugada del sábado)"],
      ["Sábado", "5:00", "Toda la noche, sin cierre"],
      ["Domingo", "Abierto desde el sábado", "24:00 (medianoche)"],
      ["Festivo de lunes a jueves", "5:00", "24:00 (medianoche)"],
      ["Víspera de festivo entre semana", "5:00", "2:00"],
      ["Mas Blau, Mercabarna, Parc Logístic (L9 Sud) y ZAL | Riu Vell, Ecoparc, Port Comercial, La Factoria (L10 Sud)", "5:00 (toda la semana)", "24:00, toda la semana (23:00 el 24 de diciembre)"],
    ],
    tableNote: "De la página de horarios de TMB, comprobada el 3 de diciembre de 2026. Las siete estaciones de la última fila mantienen de 5:00 a 24:00 toda la semana: ni cierre a las 2:00 el viernes ni noche entera el sábado.",
    openTitle: "¿A qué hora abre el metro de Barcelona?",
    open: "El metro de Barcelona abre a las **5:00** de lunes a sábado. El **domingo** no abre a las 5:00: funciona sin parar desde la noche del sábado, y cierra a medianoche. Las siete estaciones de los extremos de la L9 Sud y la L10 Sud (Mas Blau, Mercabarna, Parc Logístic, ZAL | Riu Vell, Ecoparc, Port Comercial y La Factoria) también abren a las 5:00, todos los días de la semana.",
    todayTitle: "¿A qué hora cierra el metro hoy?",
    today: "El cierre de esta noche está en el recuadro del principio de la página. La regla de la que sale: a **medianoche** de domingo a jueves (y en los festivos entre semana), a las **2:00** los viernes y la víspera de un festivo entre semana, y **sin cierre** la noche del sábado. Esas horas son las de salida del último tren desde la estación de cabecera de cada extremo de la línea.",
    fridayTitle: "¿A qué hora cierra el metro los viernes?",
    friday: "A las **2:00** de la madrugada del sábado. El mismo cierre a las 2:00 se aplica la víspera de un festivo que cae de lunes a viernes.",
    saturdayTitle: "¿A qué hora cierra el metro los sábados?",
    saturday: "No cierra: el metro abre a las **5:00** del sábado y funciona sin interrupción hasta la **medianoche del domingo**. Las siete estaciones de los extremos de la L9 Sud y la L10 Sud son la excepción: de 5:00 a 24:00 todos los días, sábados incluidos.",
    weekdayTitle: "¿A qué hora cierra el metro entre semana?",
    weekday: "A **medianoche (24:00)** de lunes a jueves y en los festivos entre semana; los viernes y la víspera de un festivo entre semana cierra a las 2:00. La hora de TMB es la de salida del último tren desde la estación de cabecera de cada extremo de la línea.",
    sundayTitle: "Horario del metro el domingo y los festivos",
    sunday: "El domingo el metro no abre a las 5:00 porque funciona sin parar desde la noche del sábado; cierra a **medianoche**. Un festivo de lunes a jueves también funciona de 5:00 a medianoche, y la víspera el metro cierra a las 2:00: las fechas están en [el calendario de festivos de Barcelona](/es/festivos/barcelona/).",
    closeTitle: "¿A qué hora pasa el último metro?",
    close: "Los últimos trenes salen de las cabeceras a las **24:00** de domingo a jueves y a las **2:00** los viernes y vísperas de festivo entre semana; la noche del sábado no hay último tren. La hora de cierre de TMB es la de salida del último tren desde la estación de cabecera de cada extremo de la línea, así que en una estación intermedia el último tren pasa más tarde. Si vas justo, cuenta con el extremo que salga antes.",
    specialTitle: "¿Hay metro toda la noche?",
    special: [
      "**Todos los sábados**, desde las 5:00 del sábado hasta la medianoche del domingo sin interrupción.",
      "**También toda la noche:** el 23 de junio (Sant Joan), el 23 de septiembre (La Mercè) y el 31 de diciembre (Nochevieja).",
      "**Cierre anticipado:** el 24 de diciembre el metro funciona de 5:00 a 23:00.",
      "TMB puede cambiarlo con poco aviso: el sábado 3 de octubre de 2026 cerró a medianoche en vez de funcionar toda la noche por el mal tiempo, y en La Mercè añadió noches sin cierre. Consulta las noticias de TMB antes de una noche señalada.",
    ],
    nightTitle: "Cuando cierra el metro: NitBus",
    night: [
      "La red **NitBus** del AMB funciona aproximadamente de **22:30 a 6:00 todas las noches del año**, cada 20 minutos aproximadamente en la mayoría de líneas (las del aeropuerto, N17 y N18, cada 15). Todas las líneas excepto la N0 y la N19 pasan por **plaza Catalunya**, el centro de la red.",
      `La Hola Barcelona incluye el NitBus. Si tienes otro título, comprueba sus condiciones antes de contar con él de noche; qué cubre y cuánto cuesta cada uno está en ${b2link("transport", "es", "el precio de la T-casual y las tarjetas de transporte")}.`,
    ],
    tramTitle: "Horario del tranvía de Barcelona",
    tramCaption: "Horario del tranvía (Trambaix y Trambesòs)",
    tramHeaders: ["Día", "Horario"],
    tramRows: [
      ["De lunes a jueves, domingos y festivos", "De 5:00 a 24:00"],
      ["Viernes, sábados y vísperas de festivo", "De 5:00 a 2:00"],
      ["Vísperas del 1 de enero, el 24 de junio y el 24 de septiembre", "Desde las 5:00, toda la noche"],
      ["24 de diciembre", "De 5:00 a 22:30"],
    ],
    tram: "A diferencia del metro, el tranvía **no** funciona toda la noche el sábado: para a las 2:00.",
    funicularTitle: "Horario del funicular de Montjuïc",
    funicular: "El funicular que sube a Montjuïc desde Paral·lel forma parte de la red de metro. Del 26 de octubre de 2026 al 28 de marzo de 2027 funciona **de 7:30 a 20:00 los laborables** y **de 9:00 a 20:00 sábados, domingos y festivos**; desde el 29 de marzo de 2027, hasta las 22:00.",
    tipsTitle: "Consejos",
    tips: [
      "**Viernes después de medianoche:** tienes metro hasta las 2:00 aproximadamente; después, NitBus.",
      "**Llegada tarde al aeropuerto:** el metro del aeropuerto sigue el mismo horario; cuando cierra, queda el NitBus.",
      `**Navidad y Fin de Año:** el horario fijo de TMB adelanta el cierre del metro el 24 de diciembre (últimos trenes a las 23:00) y lo hace funcionar toda la noche del 31 de diciembre al día de Año Nuevo; cualquier otro cambio de Navidad lo confirma en diciembre. ${christmasTransportMention("es")}`,
      `**Días de huelga:** si la huelga afecta a TMB, el metro funciona con los servicios mínimos que fija la Generalitat; mira ${b2link("strikes", "es", "qué funciona los días de huelga")}.`,
      `**Rodalies:** si sigues el viaje en tren, mira antes [las incidencias de Rodalies hoy](${rodaliesHub("es")}).`,
    ],
    faq: [
      { question: "¿A qué hora cierra el metro de Barcelona hoy?", answer: "Depende del día: a medianoche de domingo a jueves, a las 2:00 los viernes y vísperas de festivo entre semana, y el sábado no cierra en toda la noche. Arriba tienes el horario de hoy y de mañana." },
      { question: "¿A qué hora abre el metro de Barcelona?", answer: "A las 5:00 de lunes a sábado. El domingo ya está abierto, porque funciona toda la noche del sábado." },
      { question: "¿Hay metro toda la noche?", answer: "Solo la noche del sábado y algunas noches especiales: 23 de junio, 23 de septiembre y 31 de diciembre. Siete estaciones de los extremos de la L9 Sud y la L10 Sud (Mas Blau, Mercabarna, Parc Logístic, ZAL | Riu Vell, Ecoparc, Port Comercial y La Factoria) mantienen de 5:00 a 24:00 todos los días, sábados incluidos." },
      { question: "¿Hasta qué hora funciona el metro hoy?", answer: "Hasta las 24:00 de domingo a jueves, hasta las 2:00 el viernes y las vísperas de festivo entre semana, y toda la noche el sábado. El recuadro del principio dice el cierre de esta noche." },
      { question: "¿A qué hora cierra el metro los viernes?", answer: "A las 2:00 de la madrugada del sábado." },
      { question: "¿Hasta qué hora funciona el metro el domingo?", answer: "Hasta medianoche (24:00)." },
      { question: "¿Cuál es el horario del tranvía de Barcelona?", answer: "De 5:00 a 24:00 de lunes a jueves, domingos y festivos, y de 5:00 a 2:00 los viernes, sábados y vísperas de festivo." },
      { question: "¿Cómo moverse por Barcelona de noche?", answer: "Con el NitBus: aproximadamente de 22:30 a 6:00 todas las noches, cada 20 minutos en la mayoría de líneas, casi todas por plaza Catalunya." },
      { question: "¿A qué hora cierra el metro de Barcelona en Nochebuena?", answer: "Antes de lo habitual: el 24 de diciembre el metro funciona de 5:00 a 23:00, la hora a la que salen los últimos trenes de las cabeceras." },
      { question: "¿Hay metro toda la noche en Nochevieja?", answer: "Sí. TMB mantiene el metro sin interrupción toda la noche del 31 de diciembre al 1 de enero, así que se puede volver a casa después de las campanadas sin bus nocturno." },
    ],
    note: "El horario de las noches especiales cambia cada año: consulta TMB antes de una noche señalada.",
  },
  ca: {
    lead: "El metro de Barcelona obre a les **5:00** de dilluns a dissabte i tanca a **mitjanit (24:00)** de diumenge a dijous i a les **2:00** les nits de divendres i les vigílies de festiu entre setmana. La nit del **dissabte funciona sense parar** fins al diumenge, així que el diumenge al matí ja és obert. Quan tanca, agafen el relleu els autobusos nocturns **NitBus**.",
    tableTitle: "Horari del metro de Barcelona per dies",
    tableCaption: "Horari del metro",
    headers: ["Dia", "Obre", "Tanca"],
    rows: [
      ["De dilluns a dijous", "5:00", "24:00 (mitjanit)"],
      ["Divendres", "5:00", "2:00 (matinada del dissabte)"],
      ["Dissabte", "5:00", "Tota la nit, sense tancar"],
      ["Diumenge", "Obert des del dissabte", "24:00 (mitjanit)"],
      ["Festiu de dilluns a dijous", "5:00", "24:00 (mitjanit)"],
      ["Vigília de festiu entre setmana", "5:00", "2:00"],
      ["Mas Blau, Mercabarna, Parc Logístic (L9 Sud) i ZAL | Riu Vell, Ecoparc, Port Comercial, La Factoria (L10 Sud)", "5:00 (tota la setmana)", "24:00, tota la setmana (23:00 el 24 de desembre)"],
    ],
    tableNote: "De la pàgina d'horaris de TMB, comprovada el 3 de desembre de 2026. Les set estacions de l'última fila mantenen de 5:00 a 24:00 tota la setmana: ni tancament a les 2:00 el divendres ni nit sencera el dissabte.",
    openTitle: "A quina hora obre el metro de Barcelona?",
    open: "El metro de Barcelona obre a les **5:00** de dilluns a dissabte. El **diumenge** no obre a les 5:00: funciona sense parar des de la nit del dissabte, i tanca a mitjanit. Les set estacions dels extrems de la L9 Sud i la L10 Sud (Mas Blau, Mercabarna, Parc Logístic, ZAL | Riu Vell, Ecoparc, Port Comercial i La Factoria) també obren a les 5:00, tots els dies de la setmana.",
    todayTitle: "A quina hora tanca el metro avui?",
    today: "El tancament d'aquesta nit és al requadre del principi de la pàgina. La regla de què surt: a **mitjanit** de diumenge a dijous (i als festius entre setmana), a les **2:00** els divendres i la vigília d'un festiu entre setmana, i **sense tancament** la nit del dissabte. Aquestes hores són les de sortida de l'últim tren des de l'estació de capçalera de cada extrem de la línia.",
    fridayTitle: "A quina hora tanca el metro els divendres?",
    friday: "A les **2:00** de la matinada del dissabte. El mateix tancament a les 2:00 s'aplica la vigília d'un festiu que cau de dilluns a divendres.",
    saturdayTitle: "A quina hora tanca el metro els dissabtes?",
    saturday: "No tanca: el metro obre a les **5:00** del dissabte i funciona sense interrupció fins a la **mitjanit del diumenge**. Les set estacions dels extrems de la L9 Sud i la L10 Sud són l'excepció: de 5:00 a 24:00 cada dia, dissabtes inclosos.",
    weekdayTitle: "A quina hora tanca el metro entre setmana?",
    weekday: "A **mitjanit (24:00)** de dilluns a dijous i als festius entre setmana; els divendres i la vigília d'un festiu entre setmana tanca a les 2:00. L'hora de TMB és la de sortida de l'últim tren des de l'estació de capçalera de cada extrem de la línia.",
    sundayTitle: "Horari del metro el diumenge i els festius",
    sunday: "El diumenge el metro no obre a les 5:00 perquè funciona sense parar des de la nit del dissabte; tanca a **mitjanit**. Un festiu de dilluns a dijous també funciona de 5:00 a mitjanit, i la vigília el metro tanca a les 2:00: les dates són al [calendari de festius de Barcelona](/ca/festius/barcelona/).",
    closeTitle: "A quina hora passa l'últim metro?",
    close: "Els últims trens surten de les capçaleres a les **24:00** de diumenge a dijous i a les **2:00** els divendres i vigílies de festiu entre setmana; la nit del dissabte no hi ha últim tren. L'hora de tancament de TMB és la de sortida de l'últim tren des de l'estació de capçalera de cada extrem de la línia, així que en una estació del mig l'últim tren hi passa més tard. Si vas just, compta amb l'extrem que surti abans.",
    specialTitle: "Hi ha metro tota la nit?",
    special: [
      "**Tots els dissabtes**, des de les 5:00 del dissabte fins a la mitjanit del diumenge sense interrupció.",
      "**També tota la nit:** el 23 de juny (Sant Joan), el 23 de setembre (la Mercè) i el 31 de desembre (Cap d'Any).",
      "**Tancament avançat:** el 24 de desembre el metro funciona de 5:00 a 23:00.",
      "TMB ho pot canviar amb poc avís: el dissabte 3 d'octubre de 2026 va tancar a mitjanit en lloc de funcionar tota la nit pel mal temps, i per la Mercè va afegir nits sense tancament. Consulta les notícies de TMB abans d'una nit assenyalada.",
    ],
    nightTitle: "Quan tanca el metro: NitBus",
    night: [
      "La xarxa **NitBus** de l'AMB funciona aproximadament de **22:30 a 6:00 totes les nits de l'any**, cada 20 minuts aproximadament a la majoria de línies (les de l'aeroport, N17 i N18, cada 15). Totes les línies excepte la N0 i la N19 passen per la **plaça de Catalunya**, el centre de la xarxa.",
      `La Hola Barcelona inclou el NitBus. Si tens un altre títol, comprova'n les condicions abans de comptar-hi de nit; què cobreix i quant costa cadascun és a ${b2link("transport", "ca", "el preu de la T-casual i les targetes de transport")}.`,
    ],
    tramTitle: "Horari del tramvia de Barcelona",
    tramCaption: "Horari del tramvia (Trambaix i Trambesòs)",
    tramHeaders: ["Dia", "Horari"],
    tramRows: [
      ["De dilluns a dijous, diumenges i festius", "De 5:00 a 24:00"],
      ["Divendres, dissabtes i vigílies de festiu", "De 5:00 a 2:00"],
      ["Vigílies de l'1 de gener, el 24 de juny i el 24 de setembre", "Des de les 5:00, tota la nit"],
      ["24 de desembre", "De 5:00 a 22:30"],
    ],
    tram: "A diferència del metro, el tramvia **no** funciona tota la nit el dissabte: para a les 2:00.",
    funicularTitle: "Horari del funicular de Montjuïc",
    funicular: "El funicular que puja a Montjuïc des del Paral·lel forma part de la xarxa de metro. Del 26 d'octubre de 2026 al 28 de març de 2027 funciona **de 7:30 a 20:00 els feiners** i **de 9:00 a 20:00 dissabtes, diumenges i festius**; des del 29 de març de 2027, fins a les 22:00.",
    tipsTitle: "Consells",
    tips: [
      "**Divendres després de mitjanit:** tens metro fins a les 2:00 aproximadament; després, NitBus.",
      "**Arribada tard a l'aeroport:** el metro de l'aeroport segueix el mateix horari; quan tanca, queda el NitBus.",
      `**Nadal i Cap d'Any:** l'horari fix de TMB avança el tancament del metro el 24 de desembre (últims trens a les 23:00) i el fa funcionar tota la nit del 31 de desembre al dia de Cap d'Any; qualsevol altre canvi de Nadal el confirma al desembre. ${christmasTransportMention("ca")}`,
      `**Dies de vaga:** si la vaga afecta TMB, el metro funciona amb els serveis mínims que fixa la Generalitat; mira ${b2link("strikes", "ca", "què funciona els dies de vaga")}.`,
      `**Rodalies:** si continues el viatge en tren, mira abans [les incidències de Rodalies avui](${rodaliesHub("ca")}).`,
    ],
    faq: [
      { question: "A quina hora tanca el metro de Barcelona avui?", answer: "Depèn del dia: a mitjanit de diumenge a dijous, a les 2:00 els divendres i vigílies de festiu entre setmana, i el dissabte no tanca en tota la nit. A dalt tens l'horari d'avui i de demà." },
      { question: "A quina hora obre el metro de Barcelona?", answer: "A les 5:00 de dilluns a dissabte. El diumenge ja és obert, perquè funciona tota la nit del dissabte." },
      { question: "Hi ha metro tota la nit?", answer: "Només la nit del dissabte i algunes nits especials: 23 de juny, 23 de setembre i 31 de desembre. Set estacions dels extrems de la L9 Sud i la L10 Sud (Mas Blau, Mercabarna, Parc Logístic, ZAL | Riu Vell, Ecoparc, Port Comercial i La Factoria) mantenen de 5:00 a 24:00 cada dia, dissabtes inclosos." },
      { question: "Quin és l'horari del metro el divendres?", answer: "De 5:00 a 2:00 de la matinada del dissabte." },
      { question: "Quin és l'horari del metro el dissabte?", answer: "Obre a les 5:00 i no tanca fins a la mitjanit del diumenge." },
      { question: "Quin és l'horari del tramvia de Barcelona?", answer: "De 5:00 a 24:00 de dilluns a dijous, diumenges i festius, i de 5:00 a 2:00 els divendres, dissabtes i vigílies de festiu." },
      { question: "Com moure's per Barcelona de nit?", answer: "Amb el NitBus: aproximadament de 22:30 a 6:00 totes les nits, cada 20 minuts a la majoria de línies, gairebé totes per la plaça de Catalunya." },
      { question: "A quina hora tanca el metro de Barcelona la nit de Nadal?", answer: "Abans del que és habitual: el 24 de desembre el metro funciona de 5:00 a 23:00, l'hora en què surten els últims trens de les capçaleres." },
      { question: "Hi ha metro tota la nit per Cap d'Any?", answer: "Sí. TMB manté el metro sense interrupció tota la nit del 31 de desembre a l'1 de gener, de manera que es pot tornar a casa després de les campanades sense bus nocturn." },
    ],
    note: "L'horari de les nits especials canvia cada any: consulta TMB abans d'una nit assenyalada.",
  },
};

/* -------------------------------------------------------------------------- */
/* Christmas, New Year and Reis 2026-27 (lot 35C, 3 Dec 2026)                  */
/* -------------------------------------------------------------------------- */

/**
 * Why: the ES page's top query is "a que hora cierra el metro hoy" (166
 * impressions at 8.9, GSC 6 Nov-3 Dec) and December's searches add the holiday
 * nights. The three results above us (mapametrobarcelona.com,
 * metrodebarcelone.com, barcelona.com, read 3 Dec 2026) give 24 and 31
 * December from TMB's standing list but no day of this season and nothing for
 * 25-26 December, 1 January or 5 January.
 *
 * Sources, read 3 Dec 2026 (curl, browser UA):
 *  - TMB hours page (https://www.tmb.cat/ca/transport-barcelona/horari-metro-bus):
 *    "Divendres i vigílies de festius intersetmanals De 5.00 a 2.00 hores",
 *    "Dissabte Inici: a les 5.00 hores; servei continu tota la nit de dissabte a
 *    diumenge", "24 de desembre De 5.00 a 23.00 hores", "31 de desembre Servei
 *    continu tota la nit de Cap d'Any". Unchanged since 28 Oct.
 *  - TMB press room (https://noticies.tmb.cat/sala-de-premsa): newest notes 2 Dec
 *    (Glòries vestibule), 1 Dec, 30 Nov (L2), 25 Nov (Christmas lights reinforcement
 *    for 26 and 28 Nov only). No Christmas 2026-27 hours.
 *  - ATM press notes (https://www.atm.cat/comunicacio/sala-de-premsa/notes-de-premsa):
 *    no Christmas 2026 note (last season's joint note is dated 5 Dec 2025).
 *  - TMB 23 Dec 2024 ("Dimecres, dia de Nadal el metro funcionarà de 5 del matí a
 *    2 de la matinada, i dijous, Sant Esteve, el metro circularà fins a les 12 de la
 *    nit") and the 2025 notices quoted in christmas-transport.ts: every day matches
 *    the standing rules metroDay() applies, so the table says "standing timetable"
 *    and keeps last season's line beside it.
 *
 * The table reads ANNOUNCED_2026_27.metro (christmas-transport.ts): when TMB's
 * 2026-27 notice is filled there, the cells switch to it. The section lives in a
 * dateWindow until 7 Jan 2027 (the nightly cron re-renders pages carrying one), and
 * the December-bridge line in its own window until 9 Dec.
 */
// 4 Dec 2026 (worker 43A): TMB's 2026-27 notice is out (press room, 04.12.2026 11:18, "El transport públic de TMB, a
// punt per al Nadal 2026") and filled as ANNOUNCED_2026_27.metro; every day it gives matches the standing rules.
export const METRO_XMAS_AS_OF = "2026-12-04";

/**
 * Re-read TMB's press room by each date (a test fails otherwise): ATM's joint
 * note came out on 5 Dec 2025 (read by 7 Dec), TMB's Christmas Eve note on 23 Dec
 * and its New Year's Eve note on 30 Dec. If a notice is out, fill
 * ANNOUNCED_2026_27.metro in christmas-transport.ts first, then move METRO_XMAS_AS_OF.
 */
export const METRO_XMAS_REREAD_BY = ["2026-12-07", "2026-12-23", "2026-12-30"] as const;

/** The latest re-read date that has passed without a newer reading, or null. */
export function metroXmasRereadDue(today: string, asOf: string = METRO_XMAS_AS_OF): string | null {
  return METRO_XMAS_REREAD_BY.filter((date) => date <= today && asOf < date).at(-1) ?? null;
}

const XMAS_WINDOW = { from: "2026-12-01T00:00:00+01:00", until: "2027-01-07T00:00:00+01:00" } as const;
const BRIDGE_WINDOW = { from: "2026-12-01T00:00:00+01:00", until: "2026-12-09T00:00:00+01:00" } as const;
/** The December bridge: Saturday 5 to Tuesday 8 December 2026. */
export const BRIDGE_DAYS = ["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08"] as const;

const XMAS_DAY_NAME: Record<DayKey, Record<Locale, string>> = {
  christmasEve: { ca: "Nit de Nadal", es: "Nochebuena", en: "Christmas Eve" },
  christmas: { ca: "Nadal", es: "Navidad", en: "Christmas Day" },
  santEsteve: { ca: "Sant Esteve", es: "San Esteban", en: "Sant Esteve" },
  newYearsEve: { ca: "Nit de Cap d'Any", es: "Nochevieja", en: "New Year's Eve" },
  newYear: { ca: "Any Nou", es: "Año Nuevo", en: "New Year's Day" },
  reisEve: { ca: "Nit de Reis", es: "Víspera de Reyes", en: "Twelfth Night" },
  reis: { ca: "Reis", es: "Reyes", en: "Epiphany" },
};

const BRIDGE_CLOSE: Record<Locale, Record<Close, string>> = {
  ca: { midnight: "fins a mitjanit", two: "fins a les 2:00", allNight: "tota la nit", eleven: "fins a les 23:00" },
  es: { midnight: "hasta medianoche", two: "hasta las 2:00", allNight: "toda la noche", eleven: "hasta las 23:00" },
  en: { midnight: "until midnight", two: "until 2:00", allNight: "all night", eleven: "until 23:00" },
};

const XMAS_COPY: Record<
  Locale,
  {
    title: string;
    intro: string;
    caption: string;
    headers: string[];
    none: string;
    note: string;
    pending: (read: string) => string;
    announced: (url: string) => string;
    plans: string;
    bridge: (items: string) => string;
  }
> = {
  ca: {
    title: "Horari del metro per Nadal, Cap d'Any i Reis 2026-27",
    intro: "Aquest any el dia de Nadal cau en divendres i Sant Esteve en dissabte: amb l'horari general de TMB, el metro tanca a les 23:00 la nit de Nadal, funciona fins a les 2:00 el dia 25 i tota la nit del 26 al 27. Per Cap d'Any no tanca, i la nit de Reis funciona fins a les 2:00, com cada vigília de festiu.",
    caption: "Metro de Barcelona, dies de Nadal 2026-27",
    headers: ["Dia", "Metro 2026-27", "La temporada passada (TMB)"],
    none: "—",
    note: "«Horari general»: les regles fixes de TMB aplicades als dies d'aquest any. La columna de la temporada passada és el que va publicar TMB per a aquell dia, amb l'any; un guió vol dir que les notes que citem no hi dedicaven cap línia pròpia.",
    pending: (read) => `TMB encara no ha publicat els horaris especials de Nadal 2026-27 (sala de premsa de TMB consultada ${caEl(read)}). La temporada passada l'ATM va avançar els reforços el 5 de desembre i TMB va publicar l'horari de la nit de Nadal el 23 de desembre i el de Cap d'Any el 30; els avisos del 2024 i el 2025 van coincidir dia per dia amb l'horari general. Si TMB anuncia una altra hora, mana la de TMB.`,
    announced: (url) => `La columna 2026-27 ja recull l'avís de TMB per a aquests dies ([font](${url})).`,
    plans: `Què fer aquestes nits: ${b2link("christmasBarcelona", "ca", "Nadal a Barcelona")} i ${b2link("newYear", "ca", "Cap d'Any a Barcelona")}; per al bus, el NitBus, Rodalies, FGC i el tramvia de cada dia, mira l'apartat «Consells», més avall.`,
    bridge: (items) => `**Pont de desembre:** ${items}.`,
  },
  es: {
    title: "Horario del metro en Navidad, Nochevieja y Reyes 2026-27",
    intro: "Este año Navidad cae en viernes y San Esteban en sábado: con el horario general de TMB, el metro cierra a las 23:00 en Nochebuena, funciona hasta las 2:00 el día 25 y toda la noche del 26 al 27. En Nochevieja no cierra, y la víspera de Reyes funciona hasta las 2:00, como cada víspera de festivo.",
    caption: "Metro de Barcelona, días de Navidad 2026-27",
    headers: ["Día", "Metro 2026-27", "La temporada pasada (TMB)"],
    none: "—",
    note: "«Horario general»: las reglas fijas de TMB aplicadas a los días de este año. La columna de la temporada pasada es lo que publicó TMB para ese día, con el año; un guion significa que las notas que citamos no le dedicaban una línea propia.",
    pending: (read) => `TMB todavía no ha publicado los horarios especiales de Navidad 2026-27 (sala de prensa de TMB consultada el ${read}). La temporada pasada la ATM adelantó los refuerzos el 5 de diciembre y TMB publicó el horario de Nochebuena el 23 de diciembre y el de Nochevieja el 30; los avisos de 2024 y 2025 coincidieron día por día con el horario general. Si TMB anuncia otra hora, manda la de TMB.`,
    announced: (url) => `La columna 2026-27 ya recoge el aviso de TMB para estos días ([fuente](${url})).`,
    plans: `Qué hacer esas noches: ${b2link("christmasBarcelona", "es", "Navidad en Barcelona")} y ${b2link("newYear", "es", "Nochevieja en Barcelona")}; para el bus, el NitBus, Rodalies, FGC y el tranvía de cada día, mira el apartado «Consejos», más abajo.`,
    bridge: (items) => `**Puente de diciembre:** ${items}.`,
  },
  en: {
    title: "Barcelona metro hours at Christmas, New Year and Reis 2026-27",
    intro: "This year Christmas Day is a Friday and Sant Esteve (26 December) a Saturday: on TMB's standing timetable the metro closes at 23:00 on Christmas Eve, runs until 2:00 on the 25th and all night from the 26th into the 27th. It does not close on New Year's Eve, and on 5 January, the eve of Epiphany, it runs until 2:00, as before any public holiday.",
    caption: "Barcelona metro, Christmas days 2026-27",
    headers: ["Day", "Metro 2026-27", "Last season (TMB)"],
    none: "—",
    note: "'Standing timetable': TMB's fixed rules applied to this year's days. The last-season column is what TMB published for that day, with its year; a dash means the notices we cite gave that day no line of its own.",
    pending: (read) => `TMB has not published its 2026-27 Christmas hours yet (TMB press room checked on ${read}). Last season ATM announced the extra trains on 5 December, and TMB published the Christmas Eve hours on 23 December and the New Year's Eve service on the 30th; its 2024 and 2025 notices matched the standing timetable day for day. If TMB announces a different time, TMB's is the one that counts.`,
    announced: (url) => `The 2026-27 column now carries TMB's notice for these days ([source](${url})).`,
    plans: `What to do on those nights: ${b2link("christmasBarcelona", "en", "Christmas in Barcelona")} and ${b2link("newYear", "en", "New Year's Eve in Barcelona")}; for buses, NitBus, Rodalies, FGC and the tram day by day, see "Tips" below.`,
    bridge: (items) => `**December bridge:** ${items}.`,
  },
};



function dayLabel(iso: string, locale: Locale): string {
  return `${WEEKDAY_NAMES[locale][weekdayIndex(iso)] ?? ""} ${shortDate(iso, locale)}`;
}

/** The Christmas table's rows: [day, 2026-27 hours, last season's]. */
export function christmasMetroRows(locale: Locale): string[][] {
  const t = XMAS_COPY[locale];
  const metro = operatorByKey("metro");
  return TRANSPORT_DAYS.map((day) => {
    const last = metro.days[day];
    return [
      `${XMAS_DAY_NAME[day][locale]}: ${dayLabel(DAYS[day], locale)}`,
      shortCell("metro", day, locale),
      last ? `${last.short[locale]} (${last.year})` : t.none,
    ];
  });
}

/** "dissabte 5 de desembre, tota la nit; diumenge 6 de desembre, fins a mitjanit; ..." from TMB's rules. */
export function bridgeLine(locale: Locale): string {
  const items = BRIDGE_DAYS.map((iso) => `${dayLabel(iso, locale)}, ${BRIDGE_CLOSE[locale][metroDay(iso).close]}`).join("; ");
  return XMAS_COPY[locale].bridge(items);
}

/**
 * 5 Dec 2026 (lot 47A, body only; docs/SEO_EXPERIMENTS.md "2026-12-05 — Metro hours ES: Christmas on the first
 * screen"): the days of TMB's 2026-27 notice that people ask one by one, as questions inside the Christmas window
 * (they go into the FAQ structured data while it is open and leave with it on 7 Jan). Every answer is the notice's
 * own line in ANNOUNCED_2026_27.metro (TMB press room, 04.12.2026 11:18; re-read 5 Dec 2026 13:12 CET: "Divendres,
 * dia de Nadal, el metro circularà de 5 del matí a 2 de la matinada i dissabte, Sant Esteve, de forma
 * ininterrompuda durant tota la nit", "Dimarts, 5 de gener, Nit de Reis i vigília de festiu, el metro donarà servei
 * fins a les 2 de la matinada"). Nothing is printed for a day the notice does not cover.
 */
const XMAS_FAQ: Record<Locale, Partial<Record<DayKey, string>>> = {
  ca: {
    christmas: "A quina hora tanca el metro de Barcelona el dia de Nadal?",
    santEsteve: "Hi ha metro tota la nit per Sant Esteve?",
    newYear: "Fins a quina hora hi ha metro l'1 de gener?",
    reisEve: "A quina hora tanca el metro la nit de Reis?",
  },
  es: {
    christmas: "¿A qué hora cierra el metro de Barcelona el día de Navidad?",
    santEsteve: "¿Hay metro toda la noche en San Esteban?",
    newYear: "¿Hasta qué hora hay metro el 1 de enero?",
    reisEve: "¿A qué hora cierra el metro la noche de Reyes?",
  },
  en: {
    christmas: "What time does the Barcelona metro close on Christmas Day?",
    santEsteve: "Does the metro run all night on Sant Esteve (26 December)?",
    newYear: "Until what time does the metro run on 1 January?",
    reisEve: "What time does the metro close on 5 January, the night of the Three Kings?",
  },
};

const capitalise = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/** The Christmas questions, from TMB's notice; empty until the notice is filled. */
export function christmasMetroFaq(locale: Locale): { question: string; answer: string }[] {
  const announced = ANNOUNCED_2026_27.metro;
  if (!announced) return [];
  const published = dayMonthYear(announced.published ?? announced.read, locale);
  const by = { ca: `segons l'avís de TMB del ${published}`, es: `según el aviso de TMB del ${published}`, en: `according to TMB's notice of ${published}` }[locale];
  return (Object.keys(XMAS_FAQ[locale]) as DayKey[]).flatMap((day) => {
    const line = announced.days[day]?.[locale];
    const question = XMAS_FAQ[locale][day];
    if (!line || !question) return [];
    const when = dayLabel(DAYS[day], locale);
    const answer = `${capitalise(when)}: ${locale === "en" ? "the metro" : "el metro"} ${line}, ${by}.`;
    return [{ question, answer }];
  });
}

function christmasBlocks(locale: Locale): Block[] {
  const t = XMAS_COPY[locale];
  const read = dayMonthYear(METRO_XMAS_AS_OF, locale);
  const announced = ANNOUNCED_2026_27.metro;
  const questions = christmasMetroFaq(locale);
  const on: Block[] = [
    ...h2(t.title, t.intro),
    table(t.caption, t.headers, christmasMetroRows(locale), t.note),
    ...paras(announced ? t.announced(announced.url) : t.pending(read), t.plans),
    ...(questions.length ? [faq(questions)] : []),
  ];
  return [
    { type: "dateWindow", ...XMAS_WINDOW, on } as Block,
    { type: "dateWindow", ...BRIDGE_WINDOW, on: paras(bridgeLine(locale)) } as Block,
  ];
}

function body(locale: Locale) {
  const t = COPY[locale];
  return [
    lead(t.lead),
    { type: "metroTonight" as const },
    // 5 Dec 2026 (lot 47A, body only): from 1 Dec to 6 Jan the Christmas section (TMB's 2026-27 notice, table and
    // questions) and the December-bridge line come right after today's answer, where the top 3 for "horario metro
    // barcelona" put the timetable; out of the window they render nothing and the page reads as before.
    ...christmasBlocks(locale),
    ...h2(t.tableTitle),
    table(t.tableCaption, t.headers, t.rows, t.tableNote),
    callout("official", verifiedLine(locale, VERIFIED), t.note),
    ...h2(t.openTitle, t.open),
    ...h2(t.todayTitle, t.today),
    ...h2(t.weekdayTitle, t.weekday),
    ...h2(t.fridayTitle, t.friday),
    ...h2(t.saturdayTitle, t.saturday),
    ...h2(t.sundayTitle, t.sunday),
    ...h2(t.specialTitle),
    list(...t.special),
    ...h2(t.closeTitle, t.close),
    ...h2(t.nightTitle, ...t.night),
    ...h2(t.tramTitle),
    table(t.tramCaption, t.tramHeaders, t.tramRows),
    ...paras(t.tram),
    ...h2(t.funicularTitle, t.funicular),
    ...h2(t.tipsTitle),
    // 3 Nov 2026: one sentence on the L2 La Pau-Gorg closure, read from
    // l2-closure.ts so it says "back since" once L2_REOPENED is filled.
    list(...t.tips, l2ClosureMention(locale, "hours")),
    faq(t.faq),
    ...b2Related(["transport", "airport", "cards", "l2Closure"], locale),
  ];
}

export const HOURS: B2Article = {
  key: "hours",
  entryKey: "guide-barcelona-metro-hours",
  categoryKey: "public-services",
  sources: SOURCES,
  heroKey: "horaris-metro-catalunya-l1",
  heroAlt: {
    ca: "Andana de la línia 1 a l'estació de Catalunya, amb un tren arribant",
    es: "Andén de la línea 1 en la estación de Catalunya, con un tren llegando",
    en: "Line 1 platform at Catalunya station, with a train pulling in",
  },
  heroCaption: {
    ca: "El metro tanca a mitjanit entre setmana i no tanca la nit del dissabte.",
    es: "El metro cierra a medianoche entre semana y no cierra la noche del sábado.",
    en: "The metro closes at midnight on weeknights and runs all night on Saturdays.",
  },
  secondaryKey: "horaris-nitbus-n5",
  secondaryAlt: {
    ca: "Un autobús nocturn de la línia N5 amb passatgers, de nit",
    es: "Un autobús nocturno de la línea N5 con pasajeros, de noche",
    en: "An N5 night bus with passengers at night",
  },
  secondaryCaption: {
    ca: "El NitBus cobreix les hores en què el metro és tancat.",
    es: "El NitBus cubre las horas en que el metro está cerrado.",
    en: "The NitBus covers the hours when the metro is closed.",
  },
  verifiedAt: VERIFIED,
  publishedAt: "2026-10-12T21:30:00+02:00",
  editions: Object.fromEntries(
    (["ca", "es", "en"] as Locale[]).map((locale) => [locale, { ...META[locale], blocks: body(locale) }]),
  ) as B2Article["editions"],
};

export { META as HOURS_META };
