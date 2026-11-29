import { resolvePlacePhoto, type PlacePhoto, type PlacePhotoEntry } from "@/lib/content/place-photos";
import { LOCALES, type Locale } from "@/lib/i18n/config";
import { sectionPath } from "@/lib/i18n/routes";
import { CALCULATOR_IDS, calcPath, calculatorsHubPath, type CalculatorId } from "@/lib/programmatic/calculators/paths";
import { EN_FUEL_HUB_SEGMENT, EN_SPAIN_FUEL_SEGMENT, FUEL_ROUTE } from "@/lib/programmatic/fuel/paths";
import { pvpcPath } from "@/lib/programmatic/pvpc/paths";
import { SEGMENT as RODALIES_SEGMENT } from "@/lib/programmatic/rodalies/paths";

/**
 * A representative photograph for the page types that shared the site's text
 * card as og:image (28 Nov 2026 audit): the home pages, the news hub, the
 * calculators, the electricity price, Rodalies and the fuel prices.
 *
 * Google Discover shows a large image only for one at least 1,200 px wide, in
 * 16:9, and asks to "avoid using generic images (for example, your site
 * logo)" in og:image and the markup (Search Central, Discover, read 18 Nov
 * 2026). Every photograph here is already on the site, in the manifest
 * (images.ts) under an open licence with its author and Commons page, and is
 * served as the 16:9 crop of /img/16x9/<key>.jpg (discover-images.ts). None
 * was made or generated for this.
 *
 * Where the site holds no photograph of the subject itself, the entry is the
 * closest one it already uses for that topic, and says so:
 *  - electricity price, the bono social and the calculators with no topical
 *    photograph: Barcelona from the Bunkers del Carmel (the Barcelona hub's);
 *  - tax calculators: the Barcelona Customs House, a State Tax Agency office
 *    (the income-tax guide's), also for the Catalan inheritance and gift tax,
 *    which the Agència Tributària de Catalunya collects;
 *  - housing calculators: Barcelona from Park Güell (the tourist-tax guide's);
 *  - ITV and traffic fines, and the fuel prices: traffic on the Gran Via (the
 *    low-emission-zone guide's);
 *  - working days: the Diada flower offering (the work-calendar guide's).
 *
 * The page shows the photograph below the answer with its credit
 * (components/TopicPhoto.tsx), as the place photographs do.
 */
export const TOPIC_PHOTOS = {
  city: {
    key: "barcelona-hub-vista-carmel",
    alt: {
      ca: "Vista de Barcelona des dels Bunkers del Carmel, amb la ciutat fins al mar",
      es: "Vista de Barcelona desde los Bunkers del Carmel, con la ciudad hasta el mar",
      en: "Barcelona seen from the Bunkers del Carmel, over the city to the sea",
    },
    caption: {
      ca: "Barcelona des dels Bunkers del Carmel.",
      es: "Barcelona desde los Bunkers del Carmel.",
      en: "Barcelona from the Bunkers del Carmel.",
    },
  },
  street: {
    key: "clima-rambla-sol-hivern",
    alt: {
      ca: "La Rambla de Barcelona un dia assolellat de gener, amb gent amb abric i els plàtans sense fulles",
      es: "La Rambla de Barcelona un día soleado de enero, con gente con abrigo y los plátanos sin hojas",
      en: "La Rambla in Barcelona on a sunny January day, people in coats under bare plane trees",
    },
    caption: {
      ca: "La Rambla de Barcelona.",
      es: "La Rambla de Barcelona.",
      en: "La Rambla, Barcelona.",
    },
  },
  trains: {
    key: "trains-hero",
    alt: {
      ca: "Trens de Rodalies a l'Estació de França, Barcelona",
      es: "Trenes de Rodalies en la Estació de França, Barcelona",
      en: "Rodalies trains at Estació de França, Barcelona",
    },
    caption: {
      ca: "Trens de Rodalies a l'Estació de França de Barcelona.",
      es: "Trenes de Rodalies en la Estació de França de Barcelona.",
      en: "Rodalies commuter trains at Barcelona's Estació de França.",
    },
  },
  traffic: {
    key: "b2-zbe-gran-via-barcelona",
    alt: {
      ca: "Trànsit a la Gran Via de les Corts Catalanes de Barcelona",
      es: "Tráfico en la Gran Via de les Corts Catalanes de Barcelona",
      en: "Traffic on Barcelona's Gran Via de les Corts Catalanes",
    },
    caption: {
      ca: "Trànsit a la Gran Via de les Corts Catalanes, Barcelona.",
      es: "Tráfico en la Gran Via de les Corts Catalanes, Barcelona.",
      en: "Traffic on the Gran Via de les Corts Catalanes, Barcelona.",
    },
  },
  tax: {
    key: "irpf-agencia-tributaria-aduana-barcelona",
    alt: {
      ca: "Edifici de la Duana de Barcelona, que acull oficines de l'Agència Tributària, a la vora del port",
      es: "Edificio de la Aduana de Barcelona, con oficinas de la Agencia Tributaria, junto al puerto",
      en: "The Barcelona Customs House, home to Tax Agency (Agència Tributària) offices, beside the harbour",
    },
    caption: {
      ca: "Edifici de la Duana, oficina de l'Agència Tributària al port de Barcelona.",
      es: "Edificio de la Aduana, oficina de la Agencia Tributaria en el puerto de Barcelona.",
      en: "The Customs House, a Tax Agency office at the port of Barcelona.",
    },
  },
  housing: {
    key: "taxa-turistica-barcelona-skyline",
    alt: {
      ca: "Panoràmica de Barcelona des del Park Güell, amb la Sagrada Família i el mar al fons",
      es: "Panorámica de Barcelona desde el Park Güell, con la Sagrada Família y el mar al fondo",
      en: "Barcelona seen from Park Güell, with the Sagrada Família and the sea beyond",
    },
    caption: {
      ca: "Barcelona des del Park Güell.",
      es: "Barcelona desde el Park Güell.",
      en: "Barcelona from Park Güell.",
    },
  },
  calendar: {
    key: "calendari-laboral-catalunya-diada",
    alt: {
      ca: "Ofrena floral durant la Diada Nacional de Catalunya, amb rams de colors al peu del monument",
      es: "Ofrenda floral durante la Diada Nacional de Cataluña, con ramos de colores al pie del monumento",
      en: "Flowers laid at a monument during the Diada, Catalonia's national day",
    },
    caption: {
      ca: "La Diada, l'11 de setembre, és un dels festius que es fan a tot Catalunya.",
      es: "La Diada, el 11 de septiembre, es uno de los festivos de toda Cataluña.",
      en: "The Diada on 11 September is one of the holidays kept across Catalonia.",
    },
  },
} as const satisfies Record<string, PlacePhotoEntry>;

export type TopicPhotoKind = keyof typeof TOPIC_PHOTOS;

/** Each calculator's photograph: its topic's, else the city (see the list above). */
export const CALCULATOR_TOPIC: Record<CalculatorId, TopicPhotoKind> = {
  "net-salary": "tax",
  "extra-pay": "tax",
  "self-employed": "city",
  dismissal: "city",
  settlement: "city",
  unemployment: "city",
  "unemployment-subsidy": "city",
  "sick-leave": "city",
  "paid-leave": "city",
  "rent-update": "housing",
  euribor: "housing",
  mortgage: "housing",
  "home-purchase-tax": "housing",
  "home-purchase-costs": "housing",
  plusvalia: "housing",
  "inheritance-tax": "tax",
  "inheritance-tax-madrid": "tax",
  "inheritance-tax-andalucia": "tax",
  "inheritance-tax-valencia": "tax",
  "inheritance-tax-by-region": "tax",
  "gift-tax-catalonia": "tax",
  "gift-tax-madrid": "tax",
  "gift-tax-andalucia": "tax",
  "gift-tax-valencia": "tax",
  "zona-tensionada": "housing",
  "pensions-2027": "city",
  "retirement-age": "city",
  "widow-pension": "city",
  "non-contributory-pension": "city",
  "working-days": "calendar",
  "smi-2027": "city",
  "average-salary": "city",
  ipc: "city",
  "treasury-bills": "city",
  iprem: "city",
  "lottery-tax": "tax",
  itv: "traffic",
  "traffic-fines": "traffic",
  "bono-social": "city",
};

function buildIndex(): { exact: Map<string, TopicPhotoKind>; prefixes: [string, TopicPhotoKind][] } {
  const exact = new Map<string, TopicPhotoKind>();
  const prefixes: [string, TopicPhotoKind][] = [];
  for (const locale of LOCALES) {
    exact.set(`/${locale}/`, "city");
    exact.set(sectionPath("news", locale), "street");
    exact.set(calculatorsHubPath(locale), "city");
    for (const id of CALCULATOR_IDS) exact.set(calcPath(id, locale), CALCULATOR_TOPIC[id]);
    exact.set(pvpcPath(locale, "today"), "city");
    exact.set(pvpcPath(locale, "tomorrow"), "city");
    prefixes.push([`/${locale}/${RODALIES_SEGMENT}/`, "trains"]);
  }
  for (const locale of ["ca", "es"] as const) prefixes.push([`/${locale}/${FUEL_ROUTE[locale].root}/`, "traffic"]);
  prefixes.push([`/en/${EN_FUEL_HUB_SEGMENT}/`, "traffic"], [`/en/${EN_SPAIN_FUEL_SEGMENT}/`, "traffic"]);
  return { exact, prefixes };
}

let index: ReturnType<typeof buildIndex> | null = null;

/** The photograph kind of a site-relative path, or null for every other page. */
export function topicPhotoKind(path: string): TopicPhotoKind | null {
  index ??= buildIndex();
  return index.exact.get(path) ?? index.prefixes.find(([prefix]) => path.startsWith(prefix))?.[1] ?? null;
}

/** The page's photograph in one language, or null when its path has none. */
export function topicPhoto(path: string, locale: Locale): PlacePhoto | null {
  const kind = topicPhotoKind(path);
  return kind ? resolvePlacePhoto(TOPIC_PHOTOS[kind], locale) : null;
}
