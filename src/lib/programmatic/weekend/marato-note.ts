/**
 * "Sunday 13 December is La Marató": the one-line notice the weekend pages
 * carry in their header when the weekend window contains the day of La
 * Marató de 3Cat 2026 (28 Nov 2026, SEO audit 2026-11-28 action 7,
 * docs/SEO_EXPERIMENTS.md: "marató tv3 2026 data" 666 impressions at 6.9 on
 * /ca/guies/la-marato-tv3-3cat/). Same shape as election-note.ts. The day is
 * the guide's own `MARATO.date`; 3Cat's La Marató page, read 28 Nov 2026
 * (curl, https://www.3cat.cat/tv3/marato/): «La Marató 2026 del 13 de
 * desembre està dedicada a les malalties neurodegeneratives i
 * neuromusculars». Pure: the route passes the window, which moves on by
 * itself on Monday 14 Dec, so nothing needs removing.
 */

import { MARATO } from "@/lib/content/batch02/marato";
import { b2href } from "@/lib/content/batch02/shared";
import type { WeekendLocale } from "@/lib/programmatic/weekend/zones";

export interface MaratoWeekendNote {
  text: string;
  linkLabel: string;
  href: string;
}

const COPY: Record<WeekendLocale | "en", { text: string; linkLabel: string }> = {
  ca: {
    text: "El diumenge 13 de desembre és La Marató de TV3, dedicada a les malalties neurodegeneratives i neuromusculars, i activitats populars per comarques.",
    linkLabel: "La Marató de TV3 2026: horari i com donar",
  },
  es: {
    text: "El domingo 13 de diciembre es La Marató de TV3, dedicada a las enfermedades neurodegenerativas y neuromusculares, y actividades populares por comarcas.",
    linkLabel: "La Marató de TV3 2026: horario y cómo donar",
  },
  en: {
    text: "Sunday 13 December is La Marató, TV3's telethon, this year for neurodegenerative and neuromuscular diseases, with local fundraising activities by comarca.",
    linkLabel: "La Marató 2026: times and how to donate",
  },
};

export function maratoWeekendNote(window: { from: string; to: string }, locale: WeekendLocale | "en"): MaratoWeekendNote | null {
  if (window.from > MARATO.date || window.to < MARATO.date) return null;
  return { ...COPY[locale], href: b2href("marato", locale) };
}
