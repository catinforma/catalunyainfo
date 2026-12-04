/**
 * Each station's own phone, as its operator publishes it on the station's
 * page (worker 44B, read 4 Dec 2026, curl, HTTP 200, ≥1.5 s between
 * requests; robots.txt allows the pages). Owner, 4 Dec 2026: "use the
 * operator's own local number where it differs from the register". The
 * register (`tel_atenc_public`) gives Applus's paid line 902 93 02 00 for all
 * 26 Applus stations and Itevelesa's central 977 07 90 20 for its three; the
 * station pages give a local number. Applied on top of the snapshot by
 * `data.ts`, never written into it, so a snapshot rebuild keeps them.
 *
 * Read and not taken:
 *  - Applus B14 Barcelona Diputació: its page prints no station phone (only
 *    the menu's "Telèfon ITV" link): the register's number stays.
 *  - Controlauto (8 stations): the pages print the operator's two contact
 *    lines («Contacta amb nosaltres 937 399 191 972 492 912») and «trucant al
 *    telèfon 972 49 29 12», the register's number: no station number, so the
 *    register's stays.
 *  - TÜV Rheinland: seven pages give the register's own number; B16 Còrsega
 *    and B22 Sant Cugat, which have none in the register, and L04 la Seu
 *    d'Urgell - Montferrer, whose register number (937 351 654) differs from
 *    the page's (973 35 16 54), are taken.
 *  - TÜV SÜD (B26, L11, T08): tuvsud.com answers 403 to the server (4 Dec
 *    2026, as on 2 Dec): not read, the register's numbers stay.
 *
 * Each entry keeps the page's words around the number (`quote`). A date
 * guard (tests/itv-stations.test.ts) fails on PHONES_REREAD_BY.
 */

export interface StationPhone {
  /** 9 digits. */
  phone: string;
  /** The station's page on the operator's website. */
  url: string;
  /** The page's words, as published. */
  quote: string;
}

export const PHONES_READ = "2026-12-04";
/** Re-read every page (and try TÜV SÜD again) by this day. */
export const PHONES_REREAD_BY = "2027-03-04";

/** By station code (`estaci`). */
export const OPERATOR_PHONES: Readonly<Record<string, StationPhone>> = {
  B02: { phone: "933835711", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-badalona/", quote: "TELÈFON 93 383 57 11" }, // applus, register 902930200
  B05: { phone: "934735755", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-sant-just-desvern/", quote: "TELÈFON 93 473 57 55" }, // applus, register 902930200
  B07: { phone: "934770785", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-viladecans/", quote: "TELÈFON 93 477 07 85" }, // applus, register 902930200
  B08: { phone: "937994211", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-argentona/", quote: "TELÈFON 93 799 42 11" }, // applus, register 902930200
  B09: { phone: "938923311", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-vilafranca-del-penedes/", quote: "TELÈFON 93 892 33 11" }, // applus, register 902930200
  B10: { phone: "934557100", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-bcn-puigmadrona/", quote: "TELÈFON 93 455 71 00" }, // applus, register 902930200
  B11: { phone: "934800768", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-cornella-de-llobregat/", quote: "TELÈFON 93 480 07 68" }, // applus, register 902930200
  B12: { phone: "938052444", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-igualada/", quote: "TELÈFON 93 805 24 44" }, // applus, register 902930200
  B15: { phone: "932968970", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-bcn-motors/", quote: "TELÈFON 93 296 89 70" }, // applus, register 902930200
  B16: { phone: "934576661", url: "https://www.itv-tuvrheinland.es/itv-barcelona-corsega", quote: "Contacto Teléfono: 93 457 66 61" }, // tuv-rheinland, register None
  B17: { phone: "938144222", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-vilanova-i-la-geltru/", quote: "TELÈFON 93 814 42 22" }, // applus, register 902930200
  B18: { phone: "938497611", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-granollers/", quote: "TELÈFON 93 849 76 11" }, // applus, register 902930200
  B21: { phone: "936822964", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-sant-andreu-de-la-barca/", quote: "TELÈFON 93 682 29 64" }, // applus, register 902930200
  B22: { phone: "936756901", url: "https://www.itv-tuvrheinland.es/itv-sant-cugat", quote: "Contacto 93 675 69 01" }, // tuv-rheinland, register None
  B24: { phone: "937156050", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-barcelona/itv-sabadell/", quote: "TELÈFON 93 715 60 50" }, // applus, register 902930200
  B25: { phone: "938762555", url: "https://www.itevelesa.com/es/nuestras-estaciones/itv-sant-fruitos-de-bages", quote: "Tel. 938762555" }, // itevelesa, register 977079020
  G05: { phone: "972140660", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-girona/itv-puigcerda/", quote: "TELÈFON 972 14 06 60" }, // applus, register 902930200
  L02: { phone: "973200370", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-lleida/itv-lleida/", quote: "TELÈFON 973 20 03 70" }, // applus, register 902930200
  L03: { phone: "973650129", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-lleida/itv-tremp/", quote: "TELÈFON 973 65 01 29" }, // applus, register 902930200
  L04: { phone: "973351654", url: "https://www.itv-tuvrheinland.es/itv-la-seu-urgell-montferrer", quote: "Contacto 973 35 16 54" }, // tuv-rheinland, register 937351654
  L05: { phone: "973532225", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-lleida/itv-granyanella/", quote: "TELÈFON 973 53 22 25" }, // applus, register 902930200
  L07: { phone: "973402223", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-lleida/itv-artesa/", quote: "TELÈFON 973 40 22 23" }, // applus, register 902930200
  L08: { phone: "973641166", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-lleida/itv-vielha/", quote: "TELÈFON 973 64 11 66" }, // applus, register 902930200
  L09: { phone: "973620104", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-lleida/itv-sort/", quote: "TELÈFON 973 62 01 04" }, // applus, register 902930200
  L10: { phone: "973690356", url: "https://www.itevelesa.com/es/nuestras-estaciones/itv-el-pont-de-suert", quote: "Tel. 973690356" }, // itevelesa, register 977079020
  T02: { phone: "977391421", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-tarragona/itv-reus/", quote: "TELÈFON 977 39 14 21" }, // applus, register 902930200
  T03: { phone: "977597018", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-tarragona/itv-tortosa/", quote: "TELÈFON 977 59 70 18" }, // applus, register 902930200
  T04: { phone: "977402777", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-tarragona/itv-mora-la-nova/", quote: "TELÈFON 977 40 27 77" }, // applus, register 902930200
  T05: { phone: "977862324", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-tarragona/itv-montblanc/", quote: "TELÈFON 977 86 23 24" }, // applus, register 902930200
  T06: { phone: "977211635", url: "https://www.applusiteuve.com/ca-es/estaciones-itv/itv-catalunya/itv-tarragona/itv-tarragona/", quote: "TELÈFON 977 21 16 35" }, // applus, register 902930200
  T07: { phone: "977184105", url: "https://www.itevelesa.com/es/nuestras-estaciones/itv-bellvei", quote: "Tel. 977184105" }, // itevelesa, register 977079020
};

/** Stations whose operator page was read and gives no number of its own (or one equal to the register's). */
export const PHONE_REGISTER_KEPT: readonly string[] = ["B14", "B04", "G02", "G03", "G04", "G06", "G07", "G08", "G09", "B03", "B06", "B13", "B19", "B20", "B23", "L06"];
/** Stations whose operator page could not be read (403). */
export const PHONE_UNREAD: readonly string[] = ["B26", "L11", "T08"];
