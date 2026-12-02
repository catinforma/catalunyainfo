import type { DateLocale } from "./format";

/**
 * The summaries of the folded sections of the holiday town pages (3 Dec 2026,
 * lot 33B; components/Fold.tsx). Barcelona's page was 17,000-19,700 px tall on
 * a phone and 1.21 pages per session: the answer (today, the 2026 and 2027
 * tables, the Christmas shop table) stays open; the long lists and the
 * explanations fold, still in the HTML. Each summary says what is inside, in
 * the reader's words, with the count when there is one.
 */
type Copy = {
  shops: (n: number) => string;
  christmasMore: (council: boolean) => string;
  meaning: string;
  /** The English page without a metro paragraph (every town but Barcelona). */
  meaningNoMetro: string;
  faqMore: (n: number) => string;
  siblings: (n: number) => string;
  dates: string;
  /** The short in-page index under the lead: [label, anchor]. */
  index: { y2027: string; shops: string; faq: string };
};

export const TOWN_FOLDS: Record<DateLocale, Copy> = {
  ca: {
    shops: (n) => (n === 0 ? "Les normes d'obertura" : n === 1 ? "El dia amb botigues obertes i les normes" : `Els ${n} dies amb botigues obertes i les normes`),
    christmasMore: (council) => (council ? "Qui pot obrir igualment i què diu l'Ajuntament" : "Qui pot obrir igualment"),
    meaning: "A la feina, a l'escola i a les botigues",
    meaningNoMetro: "A la feina, a l'escola i a les botigues",
    faqMore: (n) => (n === 1 ? "Una pregunta més" : `${n} preguntes més`),
    siblings: (n) => (n === 1 ? "Veure el municipi" : `Veure els ${n} municipis`),
    dates: "Les pròximes dates, una per una",
    index: { y2027: "Festius del 2027", shops: "Botigues obertes", faq: "Preguntes" },
  },
  es: {
    shops: (n) => (n === 0 ? "Las normas de apertura" : n === 1 ? "El día con tiendas abiertas y las normas" : `Los ${n} días con tiendas abiertas y las normas`),
    christmasMore: (council) => (council ? "Quién puede abrir igualmente y qué dice el Ayuntamiento" : "Quién puede abrir igualmente"),
    meaning: "En el trabajo, en la escuela y en las tiendas",
    meaningNoMetro: "En el trabajo, en la escuela y en las tiendas",
    faqMore: (n) => (n === 1 ? "Una pregunta más" : `${n} preguntas más`),
    siblings: (n) => (n === 1 ? "Ver el municipio" : `Ver los ${n} municipios`),
    dates: "Las próximas fechas, una a una",
    index: { y2027: "Festivos de 2027", shops: "Tiendas abiertas", faq: "Preguntas" },
  },
  en: {
    shops: (n) => (n === 0 ? "The opening rules" : n === 1 ? "The day shops may open, and the rules" : `The ${n} days shops may open, and the rules`),
    christmasMore: (council) => (council ? "Who may open anyway, and what the town council says" : "Who may open anyway"),
    meaning: "Schools, work and the metro",
    meaningNoMetro: "Schools and work",
    faqMore: (n) => (n === 1 ? "One more question" : `${n} more questions`),
    siblings: (n) => (n === 1 ? "See the town" : `See the ${n} towns`),
    dates: "The next dates, one by one",
    index: { y2027: "2027 holidays", shops: "Shops open", faq: "Questions" },
  },
};

/** FAQ questions kept open on a town page: today and tomorrow (the live answers); the rest fold. */
export const TOWN_FAQ_OPEN = 2;
