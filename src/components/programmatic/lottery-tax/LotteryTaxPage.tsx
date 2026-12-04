import { AdSlot } from "@/components/AdSlot";
import { PageByline } from "@/components/PageByline";
import { SourceMethod } from "@/components/SourceMethod";
import { calcSourceMethod } from "@/lib/programmatic/calculators/source-method";
import { crumbPath } from "@/components/share/ShareBar";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { CalculatorNextStep, MoreCalculators } from "@/components/programmatic/calculators/MoreCalculators";
import { ShareBar } from "@/components/share/ShareBar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SourcesPolicyLink } from "@/components/SourcesPolicyLink";
import { NADAL_URLS } from "@/lib/content/batch02/loteria-nadal";
import { b2href } from "@/lib/content/batch02/shared";
import { getMessages } from "@/lib/i18n";
import { hubCrumb } from "@/lib/programmatic/calculators/hub";
import { gordoHubPath } from "@/lib/programmatic/gordo/paths";
import { checkPath } from "@/lib/programmatic/lottery-check/paths";
import { grossaCheckPath } from "@/lib/programmatic/grossa-check/paths";
import { ninoCheckPath } from "@/lib/programmatic/nino-check/paths";
import { caDel, dayMonthYear } from "@/lib/programmatic/holidays/format";
import { DRAW_SHORT, PRESET_LABEL, elDay, lotteryTaxEditions, lotteryTaxPath, money, type LtLocale } from "@/lib/programmatic/lottery-tax/copy";
import { calculateOk, type Breakdown } from "@/lib/programmatic/lottery-tax/engine";
import { AMOUNTS_PER_TICKET, DEFAULT_PRESET, SHARE_STAKE, amountsLead, amountsTable, christmasTable, examples, haciendaLine, headline, lotteryTaxFaq, lotteryTaxMeta, presetInput, prizeTable, stakesTable, type ExampleId } from "@/lib/programmatic/lottery-tax/page";
import { DRAWS, EXEMPT_PER_TICKET, QUOTE, RULES_AS_OF, SELAE_READ, SOURCES, type PresetId } from "@/lib/programmatic/lottery-tax/rules";
import { absoluteUrl } from "@/lib/site";
import { ORGANIZATION_ID, breadcrumbSchema, graph } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

import { LotteryTaxCalculator } from "./LotteryTaxCalculator";

/**
 * "Premios de lotería: cuánto se queda Hacienda" / "Premis de loteria: quant
 * se'n queda Hisenda" / "Spanish lottery prize tax": the special levy of Ley
 * 35/2006, DA 33ª, as a calculator (server-rendered on one whole El Gordo
 * décimo), then every Christmas, El Niño and La Grossa prize in one table,
 * the rule with the BOE's words, shared décimos and participaciones, worked
 * examples, the tax return, non-residents, La Grossa, questions, sources and
 * limits. Every figure comes from rules.ts through the engine.
 */

const L = <T,>(locale: LtLocale, v: Record<LtLocale, T>): T => v[locale];

export function lotteryTaxCrumbs(locale: LtLocale): Crumb[] {
  return [{ label: getMessages(locale).common.home, href: `/${locale}/` }, hubCrumb(locale), { label: lotteryTaxMeta(locale).breadcrumb, href: lotteryTaxPath(locale) }];
}

export function lotteryTaxMetadata(locale: LtLocale): Metadata {
  const m = lotteryTaxMeta(locale);
  return buildMetadata({ locale, path: lotteryTaxPath(locale), title: m.title, description: m.description, translations: lotteryTaxEditions() });
}

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener" target="_blank">
      {children}
    </a>
  );
}

function Quote({ text, href, label }: { text: string; href: string; label: string }) {
  return (
    <blockquote lang="es">
      <p>«{text}»</p>
      <footer className="text-sm">
        <A href={href}>{label}</A>
      </footer>
    </blockquote>
  );
}

const EXAMPLE_LABEL: Record<ExampleId, Record<LtLocale, string>> = {
  "one-gordo": { es: "Un décimo del Gordo", ca: "Un dècim del Gordo", en: "One El Gordo décimo" },
  "share-5": { es: "Participación de 5 € en un décimo del Gordo (25 %)", ca: "Participació de 5 € en un dècim del Gordo (25 %)", en: "€5 share of an El Gordo décimo (25%)" },
  "half-second": { es: "Medio décimo del segundo premio (dos personas a medias)", ca: "Mig dècim del segon premi (dues persones a mitges)", en: "Half a second-prize décimo (two people, half each)" },
  "two-gordo": { es: "Dos décimos del Gordo", ca: "Dos dècims del Gordo", en: "Two El Gordo décimos" },
  third: { es: "Un décimo del tercer premio", ca: "Un dècim del tercer premi", en: "One third-prize décimo" },
  grossa: { es: "Un billete del primer premio de La Grossa de Cap d'Any", ca: "Un bitllet del primer premi de La Grossa de Cap d'Any", en: "One La Grossa de Cap d'Any first-prize ticket" },
  aeat: { es: "El ejemplo de la Agencia Tributaria: un premio de 100.000 €", ca: "L'exemple de l'Agència Tributària: un premi de 100.000 €", en: "The Tax Agency's own example: a €100,000 prize" },
};

/** Short row labels of the answer table (narrow on a phone: the décimo's three figures stay on screen). */
const SHORT_LABEL: Partial<Record<PresetId, Record<LtLocale, string>>> = {
  gordo: { es: "El Gordo", ca: "El Gordo", en: "El Gordo" },
  segundo: { es: "2.º premio", ca: "2n premi", en: "2nd prize" },
  tercero: { es: "3.er premio", ca: "3r premi", en: "3rd prize" },
  cuarto: { es: "4.º premio", ca: "4t premi", en: "4th prize" },
  quinto: { es: "5.º premio", ca: "5è premi", en: "5th prize" },
  pedrea: { es: "Pedrea", ca: "Pedrea", en: "Pedrea" },
  reintegro: { es: "Reintegro", ca: "Reintegrament", en: "Reintegro" },
};

/** The bold-markup and [label](href) rendering of a sentence. */
function rich(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const label = link[1]!;
      const href = link[2]!;
      if (href.startsWith("#")) return <a key={i} href={href}>{label}</a>;
      return href.startsWith("/") ? <Link key={i} href={href}>{label}</Link> : <A key={i} href={href}>{label}</A>;
    }
    return part;
  });
}

function BreakdownCells({ b, locale, cols }: { b: Breakdown; locale: LtLocale; cols: string[] }) {
  return (
    <>
      <td data-label={cols[1]}>{money(b.gross, locale)}</td>
      <td data-label={cols[2]}>{money(b.exempt, locale)}</td>
      <td data-label={cols[3]}>{money(b.withholding, locale)}</td>
      <td data-label={cols[4]}>
        <strong>{money(b.net, locale)}</strong>
      </td>
    </>
  );
}

export function LotteryTaxRoute({ locale }: { locale: LtLocale }) {
  const meta = lotteryTaxMeta(locale);
  const crumbs = lotteryTaxCrumbs(locale);
  const h = headline();
  const M = (n: number) => money(n, locale);
  const dmy = (iso: string) => dayMonthYear(iso, locale);
  const on = (iso: string) => elDay(iso, locale);
  const selaeRead = dmy(SELAE_READ);
  const ex = M(EXEMPT_PER_TICKET);
  const g = h.gordo.total;
  const s5 = h.share5.total;
  const stakes4 = calculateOk(presetInput("gordo", 4)).total;
  const half = calculateOk(presetInput("segundo", 10)).total;
  const two = calculateOk(presetInput("gordo", 20, 2)).total;
  const gr = h.grossa.total;
  const gr2 = calculateOk(presetInput("grossa-segon")).total;
  const gr3 = presetInput("grossa-tercer").prize;
  const faq = lotteryTaxFaq(locale);
  const guide = b2href("loteriaNadal", locale);
  const grossaGuide = b2href("grossa", locale);
  const gordoHub = gordoHubPath(locale);
  const jump = L(locale, {
    es: {
      label: "Ir a",
      items: [
        { href: "#calculadora", text: "Calcular mi premio" },
        { href: "#por-importe", text: `Por importe: de ${M(AMOUNTS_PER_TICKET[0])} a 100 millones` },
        { href: checkPath(locale), text: "Comprobar tu décimo" },
        { href: guide, text: "Guía del sorteo de Navidad" },
      ],
    },
    ca: {
      label: "Ves a",
      items: [
        { href: "#calculadora", text: "Calcular el meu premi" },
        { href: "#por-importe", text: `Per import: de ${M(AMOUNTS_PER_TICKET[0])} a 100 milions` },
        { href: checkPath(locale), text: "Comprovar el teu dècim" },
        { href: guide, text: "Guia del sorteig de Nadal" },
      ],
    },
    en: {
      label: "Go to",
      items: [
        { href: "#calculadora", text: "Work out my prize" },
        { href: "#por-importe", text: `By amount: ${M(AMOUNTS_PER_TICKET[0])} to €100 million` },
        { href: checkPath(locale), text: "Check your décimo" },
        { href: guide, text: "Christmas draw guide" },
      ],
    },
  });

  const lead = L(locale, {
    es: `Hacienda se queda el 20 % de lo que pasa de ${ex} en cada décimo premiado. Un décimo del Gordo de Navidad (${M(g.gross)}) paga ${M(g.withholding)} y cobras ${M(g.net)}; una participación de 5 € en ese décimo deja ${M(s5.net)}. El segundo premio deja ${M(h.second.total.net)} por décimo y el tercero, ${M(h.third.total.net)}. Los cuartos, los quintos, la pedrea y el reintegro no pagan nada. Se retiene al cobrar y no se declara en la Renta.`,
    ca: `Hisenda es queda el 20 % del que passa de ${ex} en cada dècim premiat. Un dècim del Gordo de Nadal (${M(g.gross)}) paga ${M(g.withholding)} i en cobres ${M(g.net)}; una participació de 5 € en aquest dècim en deixa ${M(s5.net)}. El segon premi en deixa ${M(h.second.total.net)} per dècim i el tercer, ${M(h.third.total.net)}. Els quarts, els cinquens, la pedrea i el reintegrament no paguen res. Es reté en cobrar i no es declara a la Renda.`,
    en: `Spain's tax office keeps 20% of whatever each winning décimo pays above ${ex}. An El Gordo décimo (${M(g.gross)}) pays ${M(g.withholding)} and you keep ${M(g.net)}; a €5 share of that décimo leaves ${M(s5.net)}. The second prize leaves ${M(h.second.total.net)} per décimo and the third ${M(h.third.total.net)}. Fourth and fifth prizes, the pedrea and the reintegro pay nothing. It is withheld when you collect, and you do not declare it on your tax return.`,
  });
  const fresh = L(locale, {
    es: `Normas revisadas ${on(RULES_AS_OF)} en el BOE (Ley 35/2006 del IRPF, disposición adicional 33.ª, texto consolidado del 25 de noviembre de 2026) y en la Agencia Tributaria. Premios de Navidad: programa de SELAE, leído ${on(SELAE_READ)}.`,
    ca: `Normes revisades ${on(RULES_AS_OF)} al BOE (Llei 35/2006 de l'IRPF, disposició addicional 33a, text consolidat del 25 de novembre de 2026) i a l'Agència Tributària. Premis de Nadal: programa de SELAE, llegit ${on(SELAE_READ)}.`,
    en: `Rules checked ${on(RULES_AS_OF)} in the BOE (Law 35/2006 on income tax, additional provision 33, consolidated 25 November 2026) and with the Agencia Tributaria. Christmas prizes: SELAE's programme, read ${on(SELAE_READ)}.`,
  });
  const disclaimer = L(locale, {
    es: "Cálculo orientativo con la ley estatal del IRPF. Lo que cuenta es lo que te retenga y te pague quien abona el premio, y para cobrar solo vale la Lista Oficial de Premios de SELAE. Si tu caso no es el general (premio en especie, residencia en el País Vasco o Navarra, una empresa como titular), consúltalo en la Agencia Tributaria o con un asesor.",
    ca: "Càlcul orientatiu amb la llei estatal de l'IRPF. El que compta és el que et retingui i et pagui qui abona el premi, i per cobrar només val la Llista Oficial de Premis de SELAE. Si el teu cas no és el general (premi en espècie, residència al País Basc o Navarra, una empresa com a titular), consulta-ho a l'Agència Tributària o amb un assessor.",
    en: "An estimate under Spain's state income tax law. What counts is what the payer withholds and pays you, and only SELAE's official prize list (Lista Oficial de Premios) is valid for payment. If yours is not the general case (a prize in kind, living in the Basque Country or Navarre, a company as the holder), check with the Agencia Tributaria or an adviser.",
  });

  const hd = L(locale, {
    es: { answer: "Cuánto cobras de cada premio de la Lotería de Navidad", collect: "Dónde y hasta cuándo se cobra", amounts: "Cuánto se queda Hacienda según el premio", table: "Navidad, El Niño y La Grossa: todos los premios", how: "Cómo se calcula", shared: "Décimos compartidos y participaciones", examples: "Ejemplos", renta: "¿Hay que declararlo en la Renta?", nonRes: "Si no vives en España", grossa: "La Grossa de Cap d'Any y otras loterías", faq: "Preguntas frecuentes", sources: "Fuentes oficiales", limits: "Qué no calcula" },
    ca: { answer: "Quant cobres de cada premi de la Loteria de Nadal", collect: "On i fins quan es cobra", amounts: "Quant se'n queda Hisenda segons el premi", table: "Nadal, el Nen i La Grossa: tots els premis", how: "Com es calcula", shared: "Dècims compartits i participacions", examples: "Exemples", renta: "S'ha de declarar a la Renda?", nonRes: "Si no vius a Espanya", grossa: "La Grossa de Cap d'Any i altres loteries", faq: "Preguntes freqüents", sources: "Fonts oficials", limits: "Què no calcula" },
    en: { answer: "What you keep from each Christmas Lottery prize", collect: "Where and by when to collect", amounts: "How much tax a prize of any size pays", table: "Christmas, El Niño and La Grossa: every prize", how: "How it is worked out", shared: "Shared décimos and participaciones", examples: "Worked examples", renta: "Do you declare it on your tax return?", nonRes: "If you do not live in Spain", grossa: "La Grossa de Cap d'Any and other lotteries", faq: "Questions", sources: "Official sources", limits: "What it does not cover" },
  });
  const cols = L(locale, {
    es: ["Premio", "Bruto", "Exento", "Hacienda (20 %)", "Cobras"],
    ca: ["Premi", "Brut", "Exempt", "Hisenda (20 %)", "Cobres"],
    en: ["Prize", "Gross", "Tax-free", "Withheld (20%)", "You get"],
  });
  const tableCaption = L(locale, {
    es: `Por décimo entero de 20 € (La Grossa: billete de 10 €). Navidad: programa de premios de SELAE de 26 de enero de 2026, leído ${on(SELAE_READ)}; El Niño: primer premio, página de la Lotería Nacional de SELAE (${selaeRead}); La Grossa: DOGC núm. 9640, leído ${on(RULES_AS_OF)}.`,
    ca: `Per dècim sencer de 20 € (La Grossa: bitllet de 10 €). Nadal: programa de premis de SELAE de 26 de gener de 2026, llegit ${on(SELAE_READ)}; El Nen: primer premi, pàgina de la Loteria Nacional de SELAE (${selaeRead}); La Grossa: DOGC núm. 9640, llegit ${on(RULES_AS_OF)}.`,
    en: `Per whole €20 décimo (La Grossa: €10 ticket). Christmas: SELAE's prize programme of 26 January 2026, read ${on(SELAE_READ)}; El Niño: first prize, SELAE's Lotería Nacional page (${selaeRead}); La Grossa: DOGC no. 9640, read ${on(RULES_AS_OF)}.`,
  });
  const ninoNote = L(locale, {
    es: "Los demás premios de El Niño no están en la tabla: la web de SELAE no respondió a nuestras consultas en noviembre y no hemos podido leer su programa de 2027. Para otro premio, elige «Otro importe» en la calculadora y escribe lo que paga el décimo.",
    ca: "La resta de premis del Nen no són a la taula: el web de SELAE no va respondre a les nostres consultes al novembre i no n'hem pogut llegir el programa del 2027. Per a un altre premi, tria «Un altre import» a la calculadora i escriu el que paga el dècim.",
    en: "El Niño's other prizes are not in the table: SELAE's website did not answer our requests in November and we could not read its 2027 programme. For any other prize, pick «Another amount» in the calculator and type what the décimo pays.",
  });

  const howItems = L(locale, {
    es: [
      `**Por décimo.** Cada décimo premiado se calcula por separado y tiene sus propios ${ex} exentos: dos décimos del Gordo no suman un solo premio de ${M(2 * g.gross)}.`,
      `**Solo lo que pasa de ${ex}, al 20 %.** Un premio de hasta ${ex} por décimo no paga nada; uno mayor paga el 20 % de la diferencia. Cobras = premio − 20 % × (premio − ${ex}).`,
      "**Se retiene al cobrar.** Quien paga el premio (SELAE, o Loteries de Catalunya en La Grossa) descuenta el 20 % y lo ingresa en Hacienda con el modelo 230: tú recibes ya el neto.",
      "**Décimos o apuestas de menos de 0,50 €.** La parte exenta se reduce en proporción. No pasa con los décimos de 20 € ni con los billetes de La Grossa.",
    ],
    ca: [
      `**Per dècim.** Cada dècim premiat es calcula per separat i té els seus propis ${ex} exempts: dos dècims del Gordo no sumen un sol premi de ${M(2 * g.gross)}.`,
      `**Només el que passa de ${ex}, al 20 %.** Un premi de fins a ${ex} per dècim no paga res; un de més gran paga el 20 % de la diferència. Cobres = premi − 20 % × (premi − ${ex}).`,
      "**Es reté en cobrar.** Qui paga el premi (SELAE, o Loteries de Catalunya a La Grossa) descompta el 20 % i l'ingressa a Hisenda amb el model 230: tu ja reps el net.",
      "**Dècims o apostes de menys de 0,50 €.** La part exempta es redueix en proporció. No passa amb els dècims de 20 € ni amb els bitllets de La Grossa.",
    ],
    en: [
      `**Per décimo.** Each winning décimo is worked out on its own and has its own ${ex} tax-free: two El Gordo décimos are not one ${M(2 * g.gross)} prize.`,
      `**Only the part above ${ex}, at 20%.** A prize of up to ${ex} per décimo pays nothing; a bigger one pays 20% of the difference. You get = prize − 20% × (prize − ${ex}).`,
      "**Withheld when you collect.** Whoever pays the prize (SELAE, or Loteries de Catalunya for La Grossa) deducts the 20% and pays it to the tax office on form 230 (modelo 230): you receive the net amount.",
      "**Décimos or bets under €0.50.** The tax-free part shrinks in proportion. This never applies to €20 décimos or La Grossa tickets.",
    ],
  });

  const sharedText = L(locale, {
    es: [
      `Si un décimo es de varias personas (una participación de una peña, un décimo a medias con la familia), cada una tiene su parte del premio, su parte de los ${ex} exentos y su parte del 20 %. Con una participación de 5 € en un décimo de 20 € del Gordo tienes la cuarta parte: cobras ${M(s5.gross)}, tienes ${M(s5.exempt)} exentos, te retienen ${M(s5.withholding)} y te quedan ${M(s5.net)}. Si dos personas llevan a medias un décimo del segundo premio, cada una cobra ${M(half.gross)}, tiene ${M(half.exempt)} exentos, paga ${M(half.withholding)} y se queda ${M(half.net)}.`,
      "En la calculadora, escribe en «Lo que juegas de cada décimo» la cantidad que juegas según tu participación. Quien cobre el décimo para todos tiene que poder demostrar a Hacienda cómo lo ha repartido, con la identificación de cada ganador y su porcentaje:",
    ],
    ca: [
      `Si un dècim és de diverses persones (una participació d'una penya, un dècim a mitges amb la família), cadascuna té la seva part del premi, la seva part dels ${ex} exempts i la seva part del 20 %. Amb una participació de 5 € en un dècim de 20 € del Gordo en tens la quarta part: cobres ${M(s5.gross)}, en tens ${M(s5.exempt)} exempts, et retenen ${M(s5.withholding)} i et queden ${M(s5.net)}. Si dues persones porten a mitges un dècim del segon premi, cadascuna cobra ${M(half.gross)}, en té ${M(half.exempt)} exempts, paga ${M(half.withholding)} i es queda ${M(half.net)}.`,
      "A la calculadora, escriu a «El que jugues de cada dècim» la quantitat que jugues segons la teva participació. Qui cobri el dècim per a tothom ha de poder demostrar a Hisenda com l'ha repartit, amb la identificació de cada guanyador i el seu percentatge:",
    ],
    en: [
      `When a décimo belongs to several people (a share slip from a club, a décimo split with family), each one has their part of the prize, their part of the ${ex} tax-free and their part of the 20%. A €5 stake in a €20 El Gordo décimo is a quarter of it: you win ${M(s5.gross)}, ${M(s5.exempt)} is tax-free, ${M(s5.withholding)} is withheld and you keep ${M(s5.net)}. If two people share a second-prize décimo half and half, each wins ${M(half.gross)}, has ${M(half.exempt)} tax-free, pays ${M(half.withholding)} and keeps ${M(half.net)}.`,
      "In the calculator, type the amount your share slip says you play under «Your stake in each décimo». Whoever collects the décimo for everyone must be able to show the tax office how it was split, identifying each winner and their percentage:",
    ],
  });

  const rentaText = L(locale, {
    es: [
      "No. Los premios de estas loterías no se integran en la base imponible del IRPF, y si te han retenido el 20 % al cobrar no tienes que presentar ninguna otra autoliquidación por ellos. Tampoco hay que hacer nada con un premio de hasta 40.000 € por décimo.",
      "Solo si cobras un premio sujeto al gravamen sin que te lo hayan retenido (por ejemplo, de una lotería pública de otro Estado de la Unión Europea o del Espacio Económico Europeo, que la ley también incluye) tienes que presentar tú la autoliquidación, con el modelo 136. El modelo 230 no es tuyo: es el que presenta quien paga el premio con las retenciones.",
    ],
    ca: [
      "No. Els premis d'aquestes loteries no s'integren a la base imposable de l'IRPF, i si t'han retingut el 20 % en cobrar no has de presentar cap altra autoliquidació per aquests premis. Tampoc no s'ha de fer res amb un premi de fins a 40.000 € per dècim.",
      "Només si cobres un premi subjecte al gravamen sense que te l'hagin retingut (per exemple, d'una loteria pública d'un altre estat de la Unió Europea o de l'Espai Econòmic Europeu, que la llei també inclou) has de presentar tu l'autoliquidació, amb el model 136. El model 230 no és teu: és el que presenta qui paga el premi amb les retencions.",
    ],
    en: [
      "No. Prizes from these lotteries are not part of the income tax base, and once 20% has been withheld when you collect, there is no other return to file for them. Nor is there anything to do for a prize of up to €40,000 per décimo.",
      "Only if you collect a prize subject to the levy without any withholding (for example from a public lottery of another EU or EEA state, which the law also covers) do you file the return yourself, on form 136 (modelo 136). Form 230 is not yours: the payer files it with the withholdings.",
    ],
  });

  const nonResText = L(locale, {
    es: "El gravamen es el mismo para quien no reside en España: 40.000 € exentos por décimo y el 20 % del resto, retenido al cobrar, según la Agencia Tributaria (disposición adicional 5.ª de la Ley del Impuesto sobre la Renta de no Residentes). Si un convenio para evitar la doble imposición dice que el premio solo tributa en tu país, puedes pedir la devolución de la retención con el modelo 210:",
    ca: "El gravamen és el mateix per a qui no resideix a Espanya: 40.000 € exempts per dècim i el 20 % de la resta, retingut en cobrar, segons l'Agència Tributària (disposició addicional 5a de la Llei de l'impost sobre la renda de no residents). Si un conveni per evitar la doble imposició diu que el premi només tributa al teu país, pots demanar la devolució de la retenció amb el model 210:",
    en: "The levy is the same for people who do not live in Spain: €40,000 tax-free per décimo and 20% of the rest, withheld when paid, according to the Agencia Tributaria (additional provision 5 of the Non-Residents' Income Tax Act). If a double-taxation treaty says the prize is taxed only in your country, you can claim the withholding back on form 210 (modelo 210):",
  });

  const grossaText = L(locale, {
    es: [
      `La ley incluye las loterías de SELAE, las de los órganos o entidades de las comunidades autónomas, la ONCE y la Cruz Roja. La Grossa de Cap d'Any es de Loteries de Catalunya, la sociedad de lotería de la Generalitat: se sortea el ${dmy(DRAWS["grossa-2026"].date)}, el billete cuesta 10 € y el primer premio es de ${M(gr.gross)} por billete, que pagan ${M(gr.withholding)} y dejan ${M(gr.net)}. El segundo (${M(gr2.gross)}) deja ${M(gr2.net)} y el tercero (${M(gr3)}) no paga nada.`,
      "Los premios de otros juegos o concursos, que no organizan estas entidades, no pagan este gravamen: según la Agencia Tributaria son ganancias patrimoniales y van a la base general del IRPF, junto con el resto de tus ingresos.",
    ],
    ca: [
      `La llei inclou les loteries de SELAE, les dels òrgans o entitats de les comunitats autònomes, l'ONCE i la Creu Roja. La Grossa de Cap d'Any és de Loteries de Catalunya, la societat de loteria de la Generalitat: se sorteja el ${dmy(DRAWS["grossa-2026"].date)}, el bitllet costa 10 € i el primer premi és de ${M(gr.gross)} per bitllet, que paguen ${M(gr.withholding)} i en deixen ${M(gr.net)}. El segon (${M(gr2.gross)}) en deixa ${M(gr2.net)} i el tercer (${M(gr3)}) no paga res.`,
      "Els premis d'altres jocs o concursos, que no organitzen aquestes entitats, no paguen aquest gravamen: segons l'Agència Tributària són guanys patrimonials i van a la base general de l'IRPF, amb la resta dels teus ingressos.",
    ],
    en: [
      `The law covers SELAE's lotteries, those of the regions' public bodies or companies, ONCE and the Red Cross. La Grossa de Cap d'Any belongs to Loteries de Catalunya, the Catalan government's lottery company: it is drawn on ${dmy(DRAWS["grossa-2026"].date)}, a ticket costs €10 and the first prize is ${M(gr.gross)} per ticket, which pays ${M(gr.withholding)} and leaves ${M(gr.net)}. The second (${M(gr2.gross)}) leaves ${M(gr2.net)} and the third (${M(gr3)}) pays nothing.`,
      "Prizes from other games or contests, not run by these bodies, do not pay this levy: according to the Agencia Tributaria they are capital gains and go into the general income tax base, with the rest of your income.",
    ],
  });

  const links = L(locale, {
    es: { check: "Comprobar Lotería de Navidad: qué premio tiene tu número y cuánto cobras", grossaCheck: "Comprobar La Grossa de Cap d'Any (31 de diciembre): premio y neto", ninoCheck: "Comprobar Lotería del Niño (6 de enero): premio y neto", hub: "Dónde ha tocado el Gordo, cómo comprobar el décimo y dónde se cobra", guide: "Guía de la Lotería de Navidad 2026", grossa: "Guía de La Grossa de Cap d'Any 2026", aeat: "Agencia Tributaria: premios del sorteo de la lotería de Navidad" },
    ca: { check: "Comprovar la Loteria de Nadal: quin premi té el teu número i quant en cobres", grossaCheck: "Comprovar La Grossa de Cap d'Any (31 de desembre): premi i net", ninoCheck: "Comprovar la Loteria del Nen (6 de gener): premi i net", hub: "On ha tocat la loteria de Nadal, com comprovar el dècim i on es cobra", guide: "Guia de la loteria de Nadal 2026", grossa: "Guia de La Grossa de Cap d'Any 2026", aeat: "Agència Tributària: premis del sorteig de la loteria de Nadal (en castellà)" },
    en: { check: "Check your Christmas Lottery ticket: what your number wins and what you keep", grossaCheck: "Check your La Grossa de Cap d'Any ticket (31 December): prize and net", ninoCheck: "Check your El Niño lottery ticket (6 January): prize and net", hub: "Where El Gordo was sold, how to check your décimo and where to collect", guide: "Spanish Christmas Lottery 2026 guide", grossa: "La Grossa de Cap d'Any 2026 guide", aeat: "Agencia Tributaria: Christmas lottery prizes (in Spanish)" },
  });

  const limits = L(locale, {
    es: [
      "Premios en especie (un coche, un viaje): la base del gravamen se calcula de otra manera.",
      "Residentes en el País Vasco o Navarra: su IRPF lo regula la normativa foral; la calculadora aplica la ley estatal.",
      "Empresas y entidades: según la Agencia Tributaria incluyen el premio en el Impuesto sobre Sociedades y la retención del 20 % es un pago a cuenta.",
      "Premios de juegos o concursos que no organizan SELAE, las comunidades autónomas, la ONCE o la Cruz Roja.",
    ],
    ca: [
      "Premis en espècie (un cotxe, un viatge): la base del gravamen es calcula d'una altra manera.",
      "Residents al País Basc o Navarra: el seu IRPF el regula la normativa foral; la calculadora aplica la llei estatal.",
      "Empreses i entitats: segons l'Agència Tributària inclouen el premi a l'impost sobre societats i la retenció del 20 % és un pagament a compte.",
      "Premis de jocs o concursos que no organitzen SELAE, les comunitats autònomes, l'ONCE o la Creu Roja.",
    ],
    en: [
      "Prizes in kind (a car, a trip): the levy's base is worked out differently.",
      "Residents of the Basque Country or Navarre: their income tax is set by their own regional (foral) rules; the calculator applies the state law.",
      "Companies and other entities: according to the Agencia Tributaria they include the prize in corporate tax, and the 20% withheld is a payment on account.",
      "Prizes from games or contests not run by SELAE, the regions, ONCE or the Red Cross.",
    ],
  });

  const sourcesLead = L(locale, {
    es: `BOE, Agencia Tributaria y DOGC leídos ${on(RULES_AS_OF)}; las citas son literales, en castellano. SELAE (programa de premios de Navidad y página de la Lotería Nacional) leído ${on(SELAE_READ)}: su web no respondió cuando volvimos a consultarla, ${on(RULES_AS_OF)}.`,
    ca: `BOE, Agència Tributària i DOGC llegits ${on(RULES_AS_OF)}; les cites són literals, en castellà. SELAE (programa de premis de Nadal i pàgina de la Loteria Nacional) llegit ${on(SELAE_READ)}: el seu web no va respondre quan el vam tornar a consultar, ${on(RULES_AS_OF)}.`,
    en: `BOE, Agencia Tributaria and DOGC read ${on(RULES_AS_OF)}; quotes are verbatim, in Spanish. SELAE (Christmas prize programme and Lotería Nacional page) read ${on(SELAE_READ)}: its website did not answer when we checked again ${on(RULES_AS_OF)}.`,
  });

  const da = (n: string) => L(locale, { es: `Ley 35/2006 del IRPF, disposición adicional 33.ª, apartado ${n}`, ca: `Llei 35/2006 de l'IRPF, disposició addicional 33a, apartat ${n}`, en: `Law 35/2006 (IRPF), additional provision 33, section ${n}` });
  const aeatNotice = L(locale, { es: "Agencia Tributaria, «Premios del sorteo de la lotería de Navidad» (17/12/2024)", ca: "Agència Tributària, «Premios del sorteo de la lotería de Navidad» (17/12/2024)", en: "Agencia Tributaria, «Premios del sorteo de la lotería de Navidad» (17/12/2024)" });

  // 3 Dec 2026 (37A): the answer-first table, the AEAT's own words, and how to collect.
  const sub = L(locale, {
    es: { decimo: `Décimo de ${M(DRAWS["navidad-2026"].price)}`, share: `Participación de ${M(SHARE_STAKE)}`, prize: "Premio", tax: "Hacienda", net: "Cobras" },
    ca: { decimo: `Dècim de ${M(DRAWS["navidad-2026"].price)}`, share: `Participació de ${M(SHARE_STAKE)}`, prize: "Premi", tax: "Hisenda", net: "Cobres" },
    en: { decimo: `${M(DRAWS["navidad-2026"].price)} décimo`, share: `${M(SHARE_STAKE)} share`, prize: "Prize", tax: "Withheld", net: "You get" },
  });
  const answerCaption = L(locale, {
    es: `Sorteo del ${dmy(DRAWS["navidad-2026"].date)}. Premios por décimo del programa de SELAE (leído ${on(SELAE_READ)}); Hacienda: Ley 35/2006, revisada ${on(RULES_AS_OF)}.`,
    ca: `Sorteig ${caDel(dmy(DRAWS["navidad-2026"].date))}. Premis per dècim del programa de SELAE (llegit ${on(SELAE_READ)}); Hisenda: Llei 35/2006, revisada ${on(RULES_AS_OF)}.`,
    en: `Draw on ${dmy(DRAWS["navidad-2026"].date)}. Prizes per décimo from SELAE's programme (read ${on(SELAE_READ)}); tax: Law 35/2006, checked ${on(RULES_AS_OF)}.`,
  });
  const aeatRead = L(locale, {
    es: `Agencia Tributaria, «Premios del sorteo de la lotería de Navidad» (17/12/2024), leído ${on(RULES_AS_OF)}`,
    ca: `Agència Tributària, «Premios del sorteo de la lotería de Navidad» (17/12/2024), llegit ${on(RULES_AS_OF)}`,
    en: `Agencia Tributaria, «Premios del sorteo de la lotería de Navidad» (17/12/2024), read ${on(RULES_AS_OF)}`,
  });
  const answerAfter = L(locale, {
    es: `Para varios décimos, otra participación u otro sorteo, usa la [calculadora](#calculadora). El ${dmy(DRAWS["navidad-2026"].date)}, comprueba tu número en el [comprobador de la Lotería de Navidad](${checkPath(locale)}) y mira [dónde ha tocado el Gordo](${gordoHub}).`,
    ca: `Per a diversos dècims, una altra participació o un altre sorteig, fes servir la [calculadora](#calculadora). El ${dmy(DRAWS["navidad-2026"].date)}, comprova el teu número al [comprovador de la Loteria de Nadal](${checkPath(locale)}) i mira [on ha tocat la loteria de Nadal](${gordoHub}).`,
    en: `For several décimos, another share or another draw, use the [calculator](#calculadora). On ${dmy(DRAWS["navidad-2026"].date)}, check your number with the [Christmas Lottery checker](${checkPath(locale)}) and see [where El Gordo was sold](${gordoHub}).`,
  });
  const selae = (label: string) => `[${label}](${NADAL_URLS.collect})`;
  const collectItems = L(locale, {
    es: [
      `**Menos de 2.000 € por décimo:** en cualquiera de los casi 11.000 puntos de venta de SELAE (${selae("SELAE")}).`,
      `**2.000 € o más:** solo en BBVA o CaixaBank, con el documento de identidad original, sin ser cliente y sin comisión (${selae("SELAE")}).`,
      `**Más de ${ex} por décimo:** SELAE identifica a los ganadores, aunque el décimo sea de varias personas, y te paga con el 20 % de lo que pasa de ${ex} ya retenido. Si lo cobras para un grupo, tienes que poder demostrar a Hacienda quién es cada ganador y qué parte tiene (${`[Agencia Tributaria](${SOURCES.aeatNotice.url})`}).`,
      `**Plazo:** tres meses, contados desde el día siguiente al sorteo (${`[Real Decreto 1136/1979](${NADAL_URLS.expiry})`} y SELAE). Para el sorteo de 2025, el último día fue el 23 de marzo de 2026.`,
    ],
    ca: [
      `**Menys de 2.000 € per dècim:** a qualsevol dels gairebé 11.000 punts de venda de SELAE (${selae("SELAE")}).`,
      `**2.000 € o més:** només a BBVA o CaixaBank, amb el document d'identitat original, sense ser-ne client i sense comissió (${selae("SELAE")}).`,
      `**Més de ${ex} per dècim:** SELAE identifica els guanyadors, encara que el dècim sigui de diverses persones, i et paga amb el 20 % del que passa de ${ex} ja retingut. Si el cobres per a un grup, has de poder demostrar a Hisenda qui és cada guanyador i quina part té (${`[Agència Tributària](${SOURCES.aeatNotice.url})`}).`,
      `**Termini:** tres mesos, comptats des de l'endemà del sorteig (${`[Reial decret 1136/1979](${NADAL_URLS.expiry})`} i SELAE). Per al sorteig del 2025, l'últim dia va ser el 23 de març de 2026.`,
    ],
    en: [
      `**Under €2,000 per décimo:** at any of SELAE's almost 11,000 lottery shops (${selae("SELAE")}).`,
      `**€2,000 or more:** only at BBVA or CaixaBank, with your original ID, without being a customer and with no fee (${selae("SELAE")}).`,
      `**Over ${ex} per décimo:** SELAE identifies the winners, even when the décimo belongs to several people, and pays you with 20% of the part above ${ex} already withheld. If you collect for a group, you must be able to show the tax office who each winner is and their part (${`[Agencia Tributaria](${SOURCES.aeatNotice.url})`}).`,
      `**Deadline:** three months, counted from the day after the draw (${`[Royal Decree 1136/1979](${NADAL_URLS.expiry})`} and SELAE). For the 2025 draw, the last day was 23 March 2026.`,
    ],
  });
  const collectRead = L(locale, {
    es: `Puntos de venta, bancos y plazo, según SELAE (leído ${on(SELAE_READ)}; su web no responde a nuestras consultas desde noviembre) y el BOE (leído ${on(RULES_AS_OF)}). Para cobrar solo vale la Lista Oficial de Premios de SELAE.`,
    ca: `Punts de venda, bancs i termini, segons SELAE (llegit ${on(SELAE_READ)}; el seu web no respon a les nostres consultes des del novembre) i el BOE (llegit ${on(RULES_AS_OF)}). Per cobrar només val la Llista Oficial de Premis de SELAE.`,
    en: `Shops, banks and deadline according to SELAE (read ${on(SELAE_READ)}; its website has not answered our requests since November) and the BOE (read ${on(RULES_AS_OF)}). Only SELAE's official prize list (Lista Oficial de Premios) is valid for payment.`,
  });

  const appSchema = {
    "@type": "WebApplication",
    name: meta.appName,
    url: absoluteUrl(lotteryTaxPath(locale)),
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    inLanguage: locale,
    isAccessibleForFree: true,
    publisher: { "@id": ORGANIZATION_ID },
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    description: meta.description,
  };
  const faqSchema = {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const md = (text: string) => {
    const parts = text.split(/\*\*/);
    return parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : p));
  };

  return (
    <>
      <SiteHeader locale={locale} translations={lotteryTaxEditions()} />
      <main id="main">
        <article>
          <header className="border-b border-[var(--color-rule)] bg-[var(--color-surface)]">
            <div className="ci-shell py-5 md:py-8 lg:py-12">
              <Breadcrumbs items={crumbs} locale={locale} />
              <h1 className="ci-measure">{meta.h1}</h1>
              <p className="ci-measure mt-4 text-lg text-[var(--color-ink-soft)]">{lead}</p>
              {/* 4 Dec 2026 (42A): the calculator, the by-amount table and the checker one tap away on the first phone screen (the lead, title and H1 are frozen until 31 Dec). */}
              <nav className="ci-jump ci-measure" aria-label={jump.label} data-ci-placement="lottery_tax_jump">
                <ul>
                  {jump.items.map((j) => (
                    <li key={j.href}>{j.href.startsWith("#") ? <a href={j.href}>{j.text}</a> : <Link href={j.href}>{j.text}</Link>}</li>
                  ))}
                </ul>
              </nav>
              <p className="ci-measure mt-2 text-sm text-[var(--color-muted)]">{fresh}</p>
              <PageByline locale={locale} path={crumbPath(crumbs)} name={meta.h1} reviewedOn={RULES_AS_OF} />
            </div>
          </header>

          <div className="ci-shell py-10">
            <div className="ci-prose">
              {/* 3 Dec 2026 (37A): the answer first, a narrow table that keeps the décimo's three figures on a phone; the share columns scroll. */}
              <h2 id="premios-navidad">{hd.answer}</h2>
              <p>{haciendaLine(locale)}</p>
              <div className="ci-table-scroll mt-4">
                <table className="ci-local-table tabular-nums">
                  <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{answerCaption}</caption>
                  <thead>
                    <tr>
                      <th scope="col" rowSpan={2}>
                        {cols[0]}
                      </th>
                      <th scope="colgroup" colSpan={3}>
                        {sub.decimo}
                      </th>
                      <th scope="colgroup" colSpan={3}>
                        {sub.share}
                      </th>
                    </tr>
                    <tr>
                      {[sub.prize, sub.tax, sub.net, sub.prize, sub.tax, sub.net].map((c, i) => (
                        <th key={i} scope="col">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {christmasTable().map(({ preset, decimo, share }) => (
                      <tr key={preset.id}>
                        <th scope="row" className="font-normal text-[var(--color-ink)]">
                          {SHORT_LABEL[preset.id]?.[locale] ?? PRESET_LABEL[preset.id][locale]}
                        </th>
                        <td className="whitespace-nowrap">{M(decimo.gross)}</td>
                        <td className="whitespace-nowrap">{M(decimo.withholding)}</td>
                        <td className="whitespace-nowrap">
                          <strong>{M(decimo.net)}</strong>
                        </td>
                        <td className="whitespace-nowrap">{M(share.gross)}</td>
                        <td className="whitespace-nowrap">{M(share.withholding)}</td>
                        <td className="whitespace-nowrap">
                          <strong>{M(share.net)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Quote text={QUOTE.aeatExempt} href={SOURCES.aeatNotice.url} label={aeatRead} />
              <p>{rich(answerAfter)}</p>

              <div id="calculadora">
                <LotteryTaxCalculator locale={locale} initial={DEFAULT_PRESET} />
              </div>
              <SourceMethod spec={calcSourceMethod("lottery-tax")} locale={locale} />
              <p className="text-sm text-[var(--color-muted)]">
                {disclaimer} <A href={SOURCES.aeatNotice.url}>{links.aeat}</A>.
              </p>
              <CalculatorNextStep current="lottery-tax" locale={locale} />

              {/* 4 Dec 2026 (42A): the amounts people type ("si me tocan 30.000 euros", "100 millones") right under the calculator, before the all-draws table. */}
              <h2 id="por-importe">{hd.amounts}</h2>
              <p>{amountsLead(locale)}</p>
              <div className="ci-table-scroll mt-4">
                <table className="ci-local-table ci-stack-table">
                  <thead>
                    <tr>
                      {cols.map((c, i) => (
                        <th key={c} scope="col">
                          {i === 0 ? L(locale, { es: "Premio por décimo o apuesta", ca: "Premi per dècim o aposta", en: "Prize per décimo or bet" }) : c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {amountsTable().map(({ prize, result }) => (
                      <tr key={prize}>
                        <th scope="row" className="font-normal">
                          {M(prize)}
                        </th>
                        <BreakdownCells b={result.total} locale={locale} cols={cols} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>


              <h2 id="tabla">{hd.table}</h2>
              <div className="ci-table-scroll mt-4">
                <table className="ci-local-table ci-stack-table">
                  <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">{tableCaption}</caption>
                  <thead>
                    <tr>
                      {cols.map((c) => (
                        <th key={c} scope="col">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {prizeTable().map(({ preset, result }) => (
                      <tr key={preset.id}>
                        <th scope="row" className="font-normal">
                          {preset.draw === "navidad-2026" ? `${PRESET_LABEL[preset.id][locale]} · ${DRAW_SHORT[preset.draw][locale]}` : `${PRESET_LABEL[preset.id][locale]} ${DRAWS[preset.draw].date.slice(0, 4)}`}
                        </th>
                        <BreakdownCells b={result.total} locale={locale} cols={cols} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <AdSlot kind="top" locale={locale} path={crumbPath(crumbs)} />
              <p className="text-sm">{ninoNote}</p>
              {/* 2 Dec 2026: the readers of this table hold a décimo; send them to the checker (one main page per intent: "comprobar"). */}
              <p>
                {L(locale, { es: "¿Ya tienes el número? El 22 de diciembre, compruébalo en el ", ca: "Ja tens el número? El 22 de desembre, comprova'l al ", en: "Got your number? On 22 December, check it with the " })}
                <Link href={checkPath(locale)}>{L(locale, { es: "comprobador de la Lotería de Navidad", ca: "comprovador de la Loteria de Nadal", en: "Spanish Christmas Lottery checker" })}</Link>
                {L(locale, { es: ": te dice qué premio tiene, también la pedrea y el reintegro, y cuánto cobras tras Hacienda.", ca: ": et diu quin premi té, també la pedrea i el reintegrament, i quant en cobres després d'Hisenda.", en: ": it tells you what it wins, pedrea and reintegro included, and what you keep after tax." })}
              </p>

              <h2 id="como-se-calcula">{hd.how}</h2>
              <ul>
                {howItems.map((item) => (
                  <li key={item}>{md(item)}</li>
                ))}
              </ul>
              <Quote text={QUOTE.perTicket} href={SOURCES.lirpf.url} label={da("1")} />
              <Quote text={QUOTE.exempt} href={SOURCES.lirpf.url} label={da("2")} />
              <Quote text={QUOTE.rate} href={SOURCES.lirpf.url} label={da("6")} />
              <Quote text={QUOTE.minStake} href={SOURCES.lirpf.url} label={da("2")} />
              <Quote text={QUOTE.payer} href={SOURCES.aeatNotice.url} label={aeatNotice} />
              <Quote text={QUOTE.example} href={SOURCES.aeatNotice.url} label={aeatNotice} />

              <h2 id="compartidos">{hd.shared}</h2>
              <p>{sharedText[0]}</p>
              <div className="ci-table-scroll mt-4">
                <table className="ci-local-table ci-stack-table">
                  <caption className="pb-2 text-left text-sm text-[var(--color-muted)]">
                    {L(locale, {
                      es: `El Gordo (${M(g.gross)} por décimo de 20 €) según lo que juegas en tu participación: con 4 € cobras ${M(stakes4.gross)} y te quedan ${M(stakes4.net)}.`,
                      ca: `El Gordo (${M(g.gross)} per dècim de 20 €) segons el que jugues a la teva participació: amb 4 € cobres ${M(stakes4.gross)} i et queden ${M(stakes4.net)}.`,
                      en: `El Gordo (${M(g.gross)} per €20 décimo) by what your share plays: with €4 you win ${M(stakes4.gross)} and keep ${M(stakes4.net)}.`,
                    })}
                  </caption>
                  <thead>
                    <tr>
                      {cols.map((c, i) => (
                        <th key={c} scope="col">
                          {i === 0 ? L(locale, { es: "Juegas", ca: "Jugues", en: "Your stake" }) : c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stakesTable().map(({ played, result }) => (
                      <tr key={played}>
                        <th scope="row" className="font-normal">
                          {played === 20 ? L(locale, { es: "20 € (décimo entero)", ca: "20 € (dècim sencer)", en: "€20 (whole décimo)" }) : M(played)}
                        </th>
                        <BreakdownCells b={result.total} locale={locale} cols={cols} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Quote text={QUOTE.shared} href={SOURCES.lirpf.url} label={da("2")} />
              <p>{sharedText[1]}</p>
              <Quote text={QUOTE.aeatShared} href={SOURCES.aeatNotice.url} label={aeatNotice} />

              <h2 id="cobrar">{hd.collect}</h2>
              <ul>
                {collectItems.map((item) => (
                  <li key={item}>{rich(item)}</li>
                ))}
              </ul>
              <Quote text={QUOTE.identify} href={SOURCES.aeatNotice.url} label={aeatNotice} />
              <p className="text-sm text-[var(--color-muted)]">{collectRead}</p>

              <h2 id="ejemplos">{hd.examples}</h2>
              <div className="ci-table-scroll mt-4">
                <table className="ci-local-table ci-stack-table">
                  <thead>
                    <tr>
                      {cols.map((c, i) => (
                        <th key={c} scope="col">
                          {i === 0 ? L(locale, { es: "Caso", ca: "Cas", en: "Case" }) : c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {examples().map(({ id, result }) => (
                      <tr key={id}>
                        <th scope="row" className="font-normal">
                          {EXAMPLE_LABEL[id][locale]}
                        </th>
                        <BreakdownCells b={result.total} locale={locale} cols={cols} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm">
                {L(locale, {
                  es: `Dos décimos del Gordo: cada uno con sus ${ex} exentos, ${M(two.net)} en total.`,
                  ca: `Dos dècims del Gordo: cadascun amb els seus ${ex} exempts, ${M(two.net)} en total.`,
                  en: `Two El Gordo décimos: each with its own ${ex} tax-free, ${M(two.net)} in all.`,
                })}
              </p>

              <h2 id="renta">{hd.renta}</h2>
              <p>{rentaText[0]}</p>
              <Quote text={QUOTE.notInBase} href={SOURCES.lirpf.url} label={da("8")} />
              <Quote text={QUOTE.noOtherReturn} href={SOURCES.aeatNotice.url} label={aeatNotice} />
              <p>
                {rentaText[1]} <A href={SOURCES.aeat136.url}>{L(locale, { es: "Modelo 136", ca: "Model 136", en: "Form 136" })}</A> ·{" "}
                <A href={SOURCES.aeat230.url}>{L(locale, { es: "Modelo 230", ca: "Model 230", en: "Form 230" })}</A>.
              </p>
              <Quote text={QUOTE.noReturn} href={SOURCES.lirpf.url} label={da("7")} />

              <h2 id="no-residentes">{hd.nonRes}</h2>
              <p>{nonResText}</p>
              <Quote text={QUOTE.treatyRefund} href={SOURCES.aeatNonResidents.url} label={`${SOURCES.aeatNonResidents.publisher}, «${SOURCES.aeatNonResidents.name}»`} />

              <h2 id="la-grossa">{hd.grossa}</h2>
              <p>{grossaText[0]}</p>
              <Quote text={QUOTE.scope} href={SOURCES.lirpf.url} label={da("1.a")} />
              <p>{grossaText[1]}</p>

              <ul>
                <li>
                  <Link href={checkPath(locale)}>{links.check}</Link>
                </li>
                <li>
                  <Link href={grossaCheckPath(locale)}>{links.grossaCheck}</Link>
                </li>
                <li>
                  <Link href={ninoCheckPath(locale)}>{links.ninoCheck}</Link>
                </li>
                <li>
                  <Link href={gordoHub}>{links.hub}</Link>
                </li>
                <li>
                  <Link href={guide}>{links.guide}</Link>
                </li>
                <li>
                  <Link href={grossaGuide}>{links.grossa}</Link>
                </li>
              </ul>

              <h2 id="preguntas">{hd.faq}</h2>
              {faq.map((f) => (
                <section key={f.q}>
                  <h3>{f.q}</h3>
                  <p>{f.a}</p>
                </section>
              ))}

              <h2 id="fuentes">{hd.sources}</h2>
              <p>{sourcesLead}</p>
              <ul>
                {Object.values(SOURCES).map((src) => (
                  <li key={src.url}>
                    <A href={src.url}>{src.name}</A> ({src.publisher}, {src.ref}; {L(locale, { es: "leído", ca: "llegit", en: "read" })} {on(src.read)})
                  </li>
                ))}
              </ul>
              <SourcesPolicyLink locale={locale} />

              <h2 id="limites">{hd.limits}</h2>
              <ul>
                {limits.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <p className="text-sm text-[var(--color-muted)]">{disclaimer}</p>

              <MoreCalculators current="lottery-tax" locale={locale} />
            </div>
            <ShareBar locale={locale} path={lotteryTaxPath(locale)} title={meta.h1} contentType="lottery_tax_calculator" variant="full" />
          </div>
        </article>
      </main>
      <JsonLd json={graph([breadcrumbSchema(crumbs), appSchema, faqSchema])} />
      <SiteFooter locale={locale} />
    </>
  );
}
