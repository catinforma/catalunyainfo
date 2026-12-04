/**
 * "Com triar un pla": the hub's section that carries what the evergreen weekend
 * guide said and the hub did not, since the guide merged into the hub on
 * 4 Dec 2026 (lib/content/weekend/merged.ts).
 *
 * Not repeated here, because the hub already says it in "Com llegir aquesta
 * pàgina" (copy.ts `guidance`): where the agenda and the fairs come from, that
 * free means free entry and not no booking, and that a Friday or Monday holiday
 * makes the page cover the long weekend. The English hub has no such section,
 * so its tips carry those two lines too.
 *
 * Every link is built from a registry (features/shared.ts, home-tools.ts), so
 * it can only point at a page the site publishes.
 */

import { href } from "@/lib/content/features/shared";
import { PATHS as TOOL_PATHS } from "@/lib/content/home-tools";
import type { Locale } from "@/lib/i18n/config";

export interface PlanTips {
  title: string;
  paragraphs: string[];
}

export function planTips(locale: Locale): PlanTips {
  const rainy = href("rainy", locale);
  const trains = href("trains", locale);
  const holiday = `/${locale}/${TOOL_PATHS.holiday[locale]}/`;
  if (locale === "es") {
    return {
      title: "Cómo elegir un plan",
      paragraphs: [
        "**Si vas con niños**, empieza por el grupo «Con niños» de la agenda: son actividades que el organizador ha marcado como infantiles, no planes de adultos donde se admiten niños.",
        "**Para un día entero**, las ferias y los mercados suelen ser la mejor opción: horario amplio y se combinan bien con una comida en el pueblo.",
        `**Si llueve**, muchas ferias, mercados y rutas se suspenden o se reducen. Si la previsión es mala, tenemos [veinte planes para un día de lluvia](${rainy}), todos a cubierto.`,
        `**Sin coche**, cada página de zona dice qué líneas de Rodalies y regionales paran allí, y tenemos [doce escapadas en tren](${trains}).`,
        `**Para saber si un día concreto es festivo** (y si hay puente), mira [es festivo hoy](${holiday}).`,
        "**Antes de salir**, abre la web del organizador desde el enlace de cada actividad: horarios, aforo y programa pueden cambiar a última hora.",
      ],
    };
  }
  if (locale === "en") {
    return {
      title: "How to choose",
      paragraphs: [
        "**With children**, start with the \"With children\" group of the listing: activities the organiser has tagged as for children, not adult events that let them in.",
        "**For a whole day out**, fairs and markets are usually the best bet: long opening hours, and they pair well with lunch in the town.",
        "**Free means free entry**, not no booking: many free concerts and tours have limited capacity and need registration, and they fill up.",
        `**If it rains**, many fairs, markets and walks are called off or scaled back. If the forecast is poor, see [twenty things to do on a rainy day](${rainy}), all indoors.`,
        `**Without a car**, see the [twelve day trips by train](${trains}); each area page lists the Rodalies and regional lines that stop there.`,
        `**When a public holiday falls on a Friday or Monday**, the page covers the whole long weekend. To check a specific date, see [is today a public holiday](${holiday}).`,
        "**Before you go**, open the organiser's site from each activity's link: times, capacity and programmes can change at the last minute.",
      ],
    };
  }
  return {
    title: "Com triar un pla",
    paragraphs: [
      "**Si vas amb nens**, comença pel grup «Amb nens» de l'agenda: són activitats que l'organitzador ha marcat com a infantils, no plans d'adults on s'admeten criatures.",
      "**Per a un dia sencer**, les fires i els mercats solen ser la millor opció: horari ampli i es combinen bé amb un dinar al poble.",
      `**Si plou**, moltes fires, mercats i rutes se suspenen o es redueixen. Si la previsió és dolenta, tenim [vint plans per a un dia de pluja](${rainy}), tots a cobert.`,
      `**Sense cotxe**, cada pàgina de zona diu quines línies de Rodalies i regionals hi paren, i tenim [dotze escapades en tren](${trains}).`,
      `**Per saber si un dia concret és festiu** (i si hi ha pont), mira [és festiu avui](${holiday}).`,
      "**Abans de sortir**, obre el web de l'organitzador des de l'enllaç de cada activitat: horaris, aforament i programa poden canviar a última hora.",
    ],
  };
}
