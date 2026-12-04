/**
 * The council each town elects on 23 May 2027 and what the 2023 one meant in
 * seats (worker 46B, 4 Dec 2026). Pure arithmetic on official figures:
 *
 *  - Size: LOREG art. 179.1's scale (`councilSize`, read on the BOE on 4 Dec
 *    2026: "Hasta 100 residentes 3 … De 100.001 en adelante, un Concejal más
 *    por cada 100.000 residentes o fracción, añadiéndose uno más cuando el
 *    resultado sea un número par") applied to the official population on
 *    1 January 2026 (`population-2026.ts`, Real Decreto 1089/2026). The 2023
 *    councils were sized the same way from 1 January 2022 (every `padro` in the
 *    Generalitat's 2023 data equals the INE's figure for that date; see the
 *    generator's header). The scale does not apply to concejo abierto (179.2):
 *    those towns get no 2027 figure.
 *  - Majority: an absolute majority of the council's legal number of members
 *    is more than half of it (LOREG 196: the mayor is the list leader who
 *    "obtiene la mayoría absoluta de los votos de los Concejales").
 *
 * The page says the call decree (29-30 March 2027) has not been published and
 * the election date is "expected"; nothing here guesses a party's result.
 */

import { councilSize, councilSystem, OPEN_LIST_MAX } from "./results";
import { POPULATION_2026 } from "./population-2026";
import type { MunicipalList, Municipality } from "./types";

export const RD_1089_2026_URL = "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-25458";
/** The INE's per-municipality figures that the decree points to (art. 2). */
export const INE_POPULATION_URL = "https://www.ine.es/dynt3/inebase/es/index.htm?padre=517";

/** More than half of a council's members. */
export const absoluteMajority = (seats: number): number => Math.floor(seats / 2) + 1;

export interface NextCouncil {
  /** Official population on 1 January 2026. */
  population: number;
  /** Councillors to elect on 23 May 2027 (LOREG 179.1). */
  seats: number;
  majority: number;
  /** The 2023 council's size, for the comparison. */
  seats2023: number;
  /** Closed lists and D'Hondt over 250 residents; open lists up to 250 (LOREG 184). */
  system: "lists" | "open";
  /** The system differs from 2023's (the town crossed 250 residents either way). */
  systemChanged: boolean;
}

/** Null for a concejo abierto (no councillors are elected) or a town with no 2026 figure. */
export function nextCouncil(m: Municipality): NextCouncil | null {
  const system2023 = councilSystem(m.municipal);
  if (system2023 === "council") return null;
  const population = POPULATION_2026[m.code];
  if (population === undefined) return null;
  const seats = councilSize(population);
  const system = population > OPEN_LIST_MAX ? "lists" : "open";
  return { population, seats, majority: absoluteMajority(seats), seats2023: m.municipal.seats, system, systemChanged: system !== system2023 };
}

export interface Majority2023 {
  /** Of the 2023 council's legal size. */
  majority: number;
  /** The list that won an absolute majority of councillors, if one did. */
  holder: MunicipalList | null;
  /** The lists with most councillors (more than one on a tie). */
  leaders: MunicipalList[];
}

export function majority2023(m: Municipality): Majority2023 | null {
  if (councilSystem(m.municipal) === "council") return null;
  const majority = absoluteMajority(m.municipal.seats);
  const most = Math.max(0, ...m.municipal.lists.map((list) => list.seats));
  if (most === 0) return null;
  const leaders = m.municipal.lists.filter((list) => list.seats === most);
  return { majority, holder: most >= majority ? leaders[0]! : null, leaders };
}
