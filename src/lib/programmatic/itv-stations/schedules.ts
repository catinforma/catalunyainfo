/**
 * The 50 stations' hours, structured by hand from the Generalitat register's
 * text (`7dyp-y4dd`, `horari_de_servei`, read 2 Dec 2026; the register says
 * "General 2026"). Each schedule keeps the exact text it was written from
 * (`quote`); `tests/itv-stations.test.ts` fails when the snapshot's text
 * differs, so a re-read that changes a text forces this file to be re-read
 * too. Reading rules: schedule.ts.
 *
 * Re-read by ITV_STATIONS_REREAD_BY (data.ts): the 2027 texts replace these.
 */

import { on, range, rule, t, unknown, week, type Rule, type Schedule } from "./schedule";

const Y = 2026;

/* Applus (Barcelona province): the same special days, open 7-14 h. */
const APPLUS_BCN_DAYS = ["05-02", "06-23", "10-31", "12-22", "12-23", "12-29", "12-30"];
const applusBcn = (extra: string[] = [], skip: string[] = []): Rule[] => [
  ...range("04-14", "04-17", "7-14"),
  ...range("08-04", "09-12", "7-14"),
  ...on([...APPLUS_BCN_DAYS.filter((d) => !skip.includes(d)), ...extra], "7-14"),
];
const APPLUS_A = week({ mf: "7-21", sat: "8-14" });
const APPLUS_B = week({ mt: "7-22", fri: "7-21", sat: "9-14" });
const APPLUS_ARG = week({ mf: "6:30-21", sat: "8-14" });

/* Controlauto (R.V.S.A.), "General 2026" texts. */
const RVSA_FULL = week({ mf: "7-21", sat: "8-14" });
const rvsaJuly = (): Rule[] => [rule("07-01", "07-31", "mon-fri", "6:30-21:05"), { from: "07-01", to: "07-31", days: "sat", hours: "unknown" }];
const rvsaAugust = (hours: string): Rule[] => [unknown("08-01", "08-31"), rule("08-03", "08-28", "mon-fri", hours)];
const RVSA_DEC = ["12-21", "12-22", "12-23", "12-28", "12-29", "12-30"];

/* Applus (Lleida, Pirineu). */
const APPLUS_LLEIDA_WEEKS = [
  { months: [6, 7], week: week({ mf: "6-21", sat: "8-13:30" }) },
  { months: null, week: week({ mf: "7-21", sat: "8-13:30" }) },
];

const GENERAL_ONLY = { specialDaysListed: false } as const;
const LISTED = { specialDaysListed: true } as const;

export const SCHEDULES: readonly Schedule[] = [
  { id: "B02", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_A }], rules: applusBcn(), quote: "De dilluns a divendres de 7 a 21h i dissabtes de 8 a 14h. (Els dies: De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setembre. 31 octubre. 22, 23, 29 i 30 desembre. : Oberta de 7 a 14h.)" },
  { id: "B03", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "8-14" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21h. Dissabte de 8h a 14h" },
  {
    id: "B04",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: RVSA_FULL }],
    rules: [...on(["01-02"], "8-18"), ...rvsaJuly(), ...rvsaAugust("7-15"), ...on(RVSA_DEC, "8-18")],
    quote: "General 2026: de dilluns a divendres de 7 a 21. Dissabtes de 8 a 14. 2 de Gener de 8 a 18. Juliol: 6:30 a 21:05. Agost: del 3 al 28 de dilluns a divendres de 7 a 15. Des: 21, 22, 23, 28, 29 i 30. 8-18",
    note: "'Juliol: 6:30 a 21:05' read as Monday to Friday (July Saturdays unknown); 'Agost: del 3 al 28 de dilluns a divendres': the rest of August unknown.",
  },
  { id: "B05", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_B }], rules: applusBcn(), quote: "De dilluns a dijous de 7 a 22h, divendres de 7 a 21h i dissabtes de 9 a 14h. (Els dies:De 14 a 17 abril.2 maig.23 juny.De 4 agost al 12 setemb.31 octub.22, 23, 29 i 30 desembre. : Oberta de 7 a  14h)" },
  { id: "B06", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "8-14" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21h. Dissabte de 8h a 14h" },
  { id: "B07", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_B }], rules: applusBcn(), quote: "De dilluns a dijous de 7 a 22h, divendres de 7 a 21h i dissabtes de 9 a 14h. (Els dies:De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setemb. 31 octub. 22,23, 29 i 30 desemb.: Oberta de 7 a 14h)" },
  { id: "B08", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_ARG }], rules: applusBcn(), quote: "De dilluns a divendres de 6\u00bf30 a 21h i dissabtes de 8 a 14h. (Els dies: De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setembre. 31 octubre. 22, 23, 29 i 30 desembre. : Oberta de 7 a 14h.)", note: "'6¿30' read as 6:30 (the register's encoding of an apostrophe)." },
  { id: "B09", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_B }], rules: applusBcn(), quote: "De dilluns a dijous de 7 a 22h, divendres de 7 a 21h i dissabtes de 9 a 14h. (Els dies:De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setemb. 31 octub. 22,23,29 i 30 desemb. : Oberta de 7 a 14h)" },
  { id: "B10", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_A }], rules: applusBcn(), quote: "De dilluns a divendres de 7 a 21h i dissabtes de 8 a 14h. (Els dies: De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setembre. 31 octubre. 22, 23, 29 i 30 desembre. : Oberta de 7 a 14h.)" },
  { id: "B11", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_B }], rules: applusBcn(), quote: "De dilluns a dijous de 7 a 22h, divendres de 7 a 21h i dissabtes de 9 a 14h. (Els dies: De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setemb. 31 octub. 22,23,29 i 30 desemb.: Oberta de 7 a 14h)" },
  { id: "B12", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_A }], rules: applusBcn(), quote: "De dilluns a divendres de 7 a 21h i dissabtes de 8 a 14h. (Els dies: De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setembre. 31 octubre. 22, 23, 29 i 30 desembre. : Oberta de 7 a 14h.)" },
  { id: "B13", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "8-14,15-17" }) }], rules: [], quote: "De dilluns a divendres de 8h a 14h i de 15h a 17h" },
  { id: "B14", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_B }], rules: applusBcn(), quote: "De dilluns a dijous de 7 a 22h, divendres de 7 a 21h i dissabtes de 9 a 14h. (Els dies:De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setemb. 31 octub. 22,23,29 i 30 desemb.: Oberta de  7 a 14h)" },
  { id: "B15", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_B }], rules: applusBcn(), quote: "De dilluns a dijous de 7 a 22h, divendres de 7 a 21h i dissabtes de 9 a 14h. (Els dies:De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setemb. 31 octub. 22,23,29 i 30 desemb. : Oberta de 7 a 14h)" },
  { id: "B16", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21h" },
  { id: "B17", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_B }], rules: applusBcn(["02-07"]), quote: "De dilluns a dijous de 7 a 22h, divendres de 7 a 21h i dissabtes de 9 a 14h. (Els dies:7 febrer. De 14 a 17 abril. 2 maig.23 juny.De 4 agost al 12 set. 31 oct. 22,23,29 i 30 desemb.:Oberta de 7 a 14h)" },
  { id: "B18", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_ARG }], rules: applusBcn([], ["06-23"]), quote: "De dilluns a divendres de 6\u00bf30 a 21h i dissabtes de 8 a 14h. (Els dies:De 14 a 17 abril. 2 maig. De 4 agost al 12 setembre. 31 octubre. 22, 23, 29 i 30 desembre. : Oberta de 7 a 14h)", note: "No 23 June in this station's list." },
  { id: "B19", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "8-14" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21. Dissabte de 8h a 14h" },
  { id: "B20", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "8-14" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21h. Dissabtes de 8h a 14h" },
  { id: "B21", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_B }], rules: applusBcn(), quote: "De dilluns a dijous de 7 a 22h, divendres de 7 a 21h i dissabtes de 9 a 14h. (Els dies: De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setemb. 31 octub. 22,23,29 i 30 desemb.: Oberta de 7 a 14h)" },
  { id: "B22", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "8-14" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21. Dissabte de 8h a 14h" },
  { id: "B23", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "8-14" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21h. Dissabte de 8h a 14h" },
  { id: "B24", year: Y, ...LISTED, weeks: [{ months: null, week: APPLUS_A }], rules: applusBcn(), quote: "De dilluns a divendres de 7 a 21h i dissabtes de 8 a 14h. (Els dies: De 14 a 17 abril. 2 maig. 23 juny. Del 4 agost al 12 setembre. 31 octubre. 22, 23, 29 i 30 desembre. : Oberta de 7 a 14h.)" },
  { id: "B25", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "8:30-13:30" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21h. Dissabtes de 8:30h a 13:30h" },
  { id: "B26", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "7-14" }) }], rules: [], quote: "Dilluns-Divendres: 07:00h \u0096 21:00h / Dissabtes: 07:00-14:00h" },
  {
    id: "G02",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: week({ mf: "7-19" }) }],
    rules: [...rvsaAugust("7-14:15"), ...on(RVSA_DEC, "8-14,15-17")],
    quote: "General 2026, de dl a dv de 7 a 19. Agost: del 3 al 28 de dilluns a divendres de 7 a 14:15. Desembre: 21, 22, 23, 28, 29 i 30 de 8 a 14 i de 15 a 17.",
  },
  {
    id: "G03",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: RVSA_FULL }],
    rules: [...on(["01-02", "01-05"], "8-18"), ...rvsaJuly(), ...rvsaAugust("7-15"), ...on(RVSA_DEC, "8-18")],
    quote: "General 2026: dl a dv de 7 a 21. Dissabtes de 8 a 14. Gener: 2 i 5: 8 a 18. Juliol: 6:30 a 21:05. Agost: del 3 al 28 de dl a dv de 7 a 15:00. Desembre: 21, 22, 23, 28, 29 i 30 de de 8 a 18.",
  },
  {
    id: "G04",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: week({ mf: "8-14,15-19" }) }],
    rules: [...on(["01-02", "01-05"], "8-17"), ...rvsaAugust("7-14:15"), ...on(RVSA_DEC, "8-14,15-17"), ...on(["04-23", "06-23"], "8-17")],
    quote: "General 2026: dl a dv de 8 a 14 i de 15 a 19. Gener: 2 i 5: 8 a 17. Agost: del 3 al 28 de dl a dv de 7 a 14:15. Desembre: 21, 22, 23, 28, 29 i 30: 8 a 14 i de 15 a 17. Esp: 23-04 i 23-06 de 8 a 17",
  },
  {
    id: "G05",
    year: Y,
    ...LISTED,
    weeks: [
      { months: [8], week: week({ tf: "8-14,15-17", sat: "8-14" }) },
      { months: null, week: week({ ts: "8-14,15-17" }) },
    ],
    rules: on(["08-02", "08-09", "08-23", "08-30"], "8-14"),
    quote: "De dimarts a dissabte, matins 8-14h i tardes 15-17h,i dilluns tancat. (Agost: de dimarts a divendres,matins 8-14h i tardes 15-17h,i dissabtes 8-14h)(Els dies: 2,9,23 i 30 agost : oberta de 8 a 14h)",
    note: "2, 9, 23 and 30 Aug 2026 are Sundays: open 8-14 as the text says.",
  },
  {
    id: "G06",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: RVSA_FULL }],
    rules: [...on(["01-02", "01-05"], "8-18"), ...rvsaJuly(), ...rvsaAugust("7-20:15"), ...on(RVSA_DEC, "8-18"), ...on(["04-23", "06-23"], "8-17")],
    quote: "Gen 2026: de dll a dv de 7 a 21. Dis. de 8 a 14. Gen: 2 i 5 de 8 a 18. Jul: 6:30 a 21:05. Ag: del 3 al 28 de dll a dv de 7 a 20:15. Des: 21, 22, 23, 28, 29 i 30 de 8 a 18. Esp: 23-04 i 23-06 de 8 a 17",
    note: "'Gen 2026' read as 'General 2026' (the other Controlauto texts' heading); 'Dis.' = dissabtes.",
  },
  {
    id: "G07",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: RVSA_FULL }],
    rules: [...on(["01-02", "01-05"], "8-18"), ...rvsaJuly(), ...rvsaAugust("7-15"), ...on(RVSA_DEC, "8-18"), ...on(["04-23", "06-23"], "8-17")],
    quote: "Gen 2026: de dll a dv de 7 a 21. Dis de 8 a 14. Gen: 2 i 5 de 8 a 18. Jul: 6:30 a 21:05. Agost: del 3 al 28 de dl a dv de 7 a 15. Des: 21, 22, 23, 28, 29 i 30 de 8 a 18. Esp: 23-04 i 23-06 de 8 a 17",
  },
  {
    id: "G08",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: week({ mf: "8-14,15-17" }) }],
    rules: rvsaAugust("7-14:15"),
    quote: "General 2026: dl a dv de 8 a 14 i de 15 a 17. Agost: del 3 al 28 de dl a dv de 7 a 14:15.",
  },
  {
    id: "G09",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: RVSA_FULL }],
    rules: [...on(["01-02", "01-05"], "8-18"), ...rvsaJuly(), ...rvsaAugust("7-15"), ...on(RVSA_DEC, "8-18"), ...on(["04-23", "06-23"], "8-18")],
    quote: "Gen 2026: de dl a dv de 7 a 21. Ds de 8 a 14. Gen: 2 i 5 de 8 a 18. Jul: 6:30 a 21:05. Agost: del 3 al 28 de dl a dv de 7 a 15. Des: 21, 22, 23, 28, 29 i 30 de 8 a 18. Esp: 23-04 i 23-06 de 8 a 18.",
  },
  {
    id: "L02",
    year: Y,
    ...LISTED,
    weeks: APPLUS_LLEIDA_WEEKS,
    rules: [...on(["04-14", "04-15", "04-16", "04-17", "04-22", "05-02", "05-13", "06-23", "09-30", "10-31", "12-22", "12-23", "12-29", "12-30"], "7-14"), ...range("08-04", "09-12", "7-14")],
    quote: "(Gen-maig i ago-des:dill-div 7-21h)(Juny-jul:dill-div 6-21h)(Dissab. 8-13\u00bf30h)(Els dies:14,15,16,17 i 22 abril.2 i 13 maig.23 juny.De 4 agost a 12 set.30 set. 31 oct.22,23,29 i 30 des.:Oberta 7 a 14h)",
    note: "'Dissab. 8-13¿30h' read as 8:00-13:30.",
  },
  {
    id: "L03",
    year: Y,
    ...LISTED,
    weeks: [{ months: [8], week: week({ mt: "7-14:15", fri: "7-14" }) }, { months: null, week: week({ mf: "8-14,15-17" }) }],
    rules: on(["12-22", "12-23", "12-29", "12-30"], "8-15"),
    quote: "De dilluns a divendres, matins 8-14h i tardes 15-17h, i dissabtes tancat. (D'1 a 31 d'agost: Oberta de dilluns a dij de 7 a 14'15h i div de 7 a 14h) (Els dies 22,23,29 i 30 desemb: Oberta de 8 a 15h)",
  },
  { id: "L04", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "8-14,15-17" }) }], rules: [], quote: "De dilluns a divendres de 8h a 14h i de 15h a 17h" },
  {
    id: "L05",
    year: Y,
    ...LISTED,
    weeks: APPLUS_LLEIDA_WEEKS,
    rules: [...on(["04-16", "04-17", "04-22", "04-23", "05-02", "06-23", "12-22", "12-23", "12-29", "12-30"], "7-14"), ...range("08-04", "09-12", "7-14")],
    quote: "(Gen-maig i ago-des:dill-div 7-21h)(Juny-jul:dill-div 6-21h)(Dissabtes 8-13\u00bf30h)(Els dies: 16,17,22 i 23 abril. 2 maig. 23 juny. De 4 agost al 12 setem. 22,23,29 i 30 desemb.: Oberta de 7 a 14h)",
  },
  { id: "L06", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "8-14,15-17" }) }], rules: [], quote: "De dilluns a divendres de 8h a 14h i de 15h a 17h" },
  {
    id: "L07",
    year: Y,
    ...LISTED,
    weeks: [{ months: [8], week: week({ mt: "7-14:15", fri: "7-14" }) }, { months: null, week: week({ mf: "8-14,15-17" }) }],
    rules: on(["12-22", "12-23", "12-29", "12-30"], "7-15"),
    quote: "De dill a div de 8-14h i 15-17h, i diss tancat. (D'1 a 31 agost: Oberta de dill a dij de 7-14'15h i div de 7-14h) (Els dies: 22,23,29 i 30 desembre: Oberta de 7-15h)",
  },
  {
    id: "L08",
    year: Y,
    ...LISTED,
    weeks: [{ months: [8], week: week({ mt: "7-14:15", fri: "7-14" }) }, { months: null, week: week({ mf: "8-13:30,14:30-17" }) }],
    rules: on(["12-22", "12-23", "12-29", "12-30"], "8-15"),
    quote: "De dill a div de 8-13'30h i 14'30-17~h, i diss tancat. (D'1 a 31 agost: Oberta de dill a dij de 7-14'15h i div de 7-14h) (Els dies: 22,23,29 i 30 desembre: Oberta de 8-15h)",
    note: "'14'30-17~h' read as 14:30-17:00 (stray tilde).",
  },
  {
    id: "L09",
    year: Y,
    ...LISTED,
    weeks: [{ months: [8], week: week({ mt: "7-14:15", fri: "7-14" }) }, { months: null, week: week({ mf: "8-13:30,14:30-17" }) }],
    rules: on(["12-22", "12-23", "12-29", "12-30"], "8-15"),
    quote: "De dill a div de 8-13'30h i 14'30-17h, i diss tancat. (D'1 a 31 agost: Oberta de dill a dij de 7-14'15h i div de 7-14h) (Els dies: 22,23,29 i 30 desembre: Oberta de 8-15h)",
  },
  { id: "L10", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "8-14,15-17" }) }], rules: [], quote: "De dilluns a divendres de 8h a 14h i de 15h a 17h." },
  { id: "L11", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "7-14" }) }], rules: [], quote: "Dilluns-Divendres: 07:00h \u0096 21:00h  / Dissabtes: 07:00-14:00h" },
  {
    id: "T02",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: week({ mf: "6-14,14:30-21:30", sat: "8-13" }) }],
    rules: [
      ...on(["01-02", "01-05", "04-16", "04-17", "04-30", "05-02", "06-23", "06-25", "06-26", "06-27", "09-26", "10-31", "12-22", "12-23", "12-29", "12-30"], "7-14"),
      ...range("08-04", "09-12", "7-14"),
    ],
    quote: "De dill. a div. de 6 a 14h i 14'30 a 21'30h i dissab. de 8 a 13h (Els dies:2 i 5 gener.16,17 i 30 abril.2 maig.23,25,26 i 27 juny.De 4 agost al 12 set.26 set.31 oct.22,23,29 i 30 des.:Oberta 7 a 14h)",
  },
  {
    id: "T03",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: week({ mf: "6:30-21:30", sat: "8-13" }) }],
    rules: [
      ...on(["01-02", "01-03", "05-02", "06-23", "06-25", "06-26", "06-27", "06-30", "10-31", "12-22", "12-23", "12-29", "12-30"], "7-14"),
      ...range("04-14", "04-17", "7-14"),
      ...range("08-04", "09-14", "7-14"),
    ],
    quote: "De dilluns a divendres de 6'30 a 21'30h i dissab de 8 a 13h (Els dies: 2 i 3 gener. De 14 a 17 abril.2 maig. 23,25,26,27 i 30 juny.De 4 agost al 14 setemb.31 oct.22,23,29 i 30 desemb.: Oberta 7 a 14h)",
  },
  {
    id: "T04",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: week({ mf: "8:30-14,16-18:30" }) }],
    rules: [
      ...range("04-14", "04-17", "7-15"),
      ...range("08-05", "09-14", "7-14"),
      ...on(["05-02", "06-23", "06-25", "06-26", "06-27", "10-23", "10-31", "12-09", "12-10", "12-11", "12-12", "12-19"], "7-15"),
    ],
    quote: "De dill a div de 8'30-14h i 16-18'30h, diss tancat. (Dies:De 14 a 17 abril.2 maig.23,25,26 i 27 juny.23 i 31 oct.9,10,11,12 i 19 desem:Oberta 7-15h)(De 5 agost a 14 setemb:Oberta de 7-14h)",
    note: "12 and 19 Dec 2026 are Saturdays (normally closed): open 7-15 as the text names them.",
  },
  {
    id: "T05",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: week({ mf: "7-21:30", sat: "8-13" }) }],
    rules: [
      ...on(["01-02", "01-03", "04-17", "05-02", "06-23", "06-25", "06-26", "06-27", "10-31", "12-05", "12-22", "12-23", "12-29", "12-30"], "7-14"),
      ...range("08-04", "09-14", "7-14"),
    ],
    quote: "De dilluns a divendres de 7 a 21'30h i dissabtes de 8 a 13h. (Els dies:2 i 3 gener.17 abril.2 maig.23,25,26 i 27 juny.De 4 agost a 14 setembre.31 octubre.5,22,23,29 i 30 desembre:Oberta de 7-14h)",
  },
  {
    id: "T06",
    year: Y,
    ...LISTED,
    weeks: [{ months: null, week: week({ mf: "6-14,14:30-21:30", sat: "8:30-13:30" }) }],
    rules: [
      ...on(["01-02", "01-03", "05-02", "06-23", "09-22", "12-09", "12-10", "12-11", "12-12", "12-22", "12-23", "12-29", "12-30"], "7-14"),
      ...range("04-14", "04-17", "7-14"),
      ...range("08-04", "09-14", "7-14"),
    ],
    quote: "De dilluns a divendres 6-14h i 14'30-21'30h i dissabt 8'30-13'30h. (Dies:2 i 3 gener.De 14 a 17 abril.2 maig.23 juny.De 4 agost a 14 setemb.22 setemb.9,10,11,12,22,23,29 i 30 desemb:Oberta de 7 a 14h)",
  },
  { id: "T07", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "8:30-13:30" }) }], rules: [], quote: "De dilluns a divendres de 7h a 21h. Dissabtes de 8:30h a 13:30h" },
  { id: "T08", year: Y, ...GENERAL_ONLY, weeks: [{ months: null, week: week({ mf: "7-21", sat: "7-14" }) }], rules: [], quote: "Dilluns-Divendres: 07:00h \u0096 21:00h   /  Dissabtes: 07:00-14:00h" },
];

/** Keeps `t` in the module's surface for tests that build intervals the same way. */
export { t };
