import type { RuleRef, SourceLink, SourceMethodSpec } from "@/lib/content/source-method";
import { INE_PAGES } from "@/lib/programmatic/average-salary/ine";
import { SALARY_DATA_AS_OF } from "@/lib/programmatic/average-salary/data";
import { RULES_AS_OF as BONO_AS_OF, SOURCES as BONO } from "@/lib/programmatic/bono-social/rules";
import type { CalculatorId } from "@/lib/programmatic/calculators/paths";
import { RULES_AS_OF as EMPLOYMENT_AS_OF, SOURCE as EMPLOYMENT } from "@/lib/programmatic/employment/rules";
import { RULES_AS_OF as EURIBOR_AS_OF, NORMS as EURIBOR_NORMS, URLS as EURIBOR_URLS } from "@/lib/programmatic/euribor/rules";
import { EXTRA_PAY_RULES_AS_OF, OFFICIAL_LINKS as EXTRA_PAY_LINKS, SOURCES as EXTRA_PAY } from "@/lib/programmatic/extra-pay/rules";
import { ANDALUCIA_GIFT_SOURCES } from "@/lib/programmatic/gift-tax/regions/andalucia";
import { CATALONIA_GIFT_SOURCES } from "@/lib/programmatic/gift-tax/regions/catalonia";
import { MADRID_GIFT_SOURCES } from "@/lib/programmatic/gift-tax/regions/madrid";
import { RULES_AS_OF as GIFT_AS_OF } from "@/lib/programmatic/gift-tax/regions/state";
import { VALENCIA_GIFT_SOURCES } from "@/lib/programmatic/gift-tax/regions/valencia";
import { COMMUNITIES_AS_OF } from "@/lib/programmatic/home-purchase-tax/as-of";
import { BOE_TEXTS } from "@/lib/programmatic/home-purchase-tax/rules";
import { RULES_AS_OF as CMP_AS_OF, STATE_SOURCES as CMP } from "@/lib/programmatic/inheritance-compare/state";
import { ANDALUCIA_SOURCES } from "@/lib/programmatic/inheritance-tax/regions/andalucia";
import { MADRID_SOURCES } from "@/lib/programmatic/inheritance-tax/regions/madrid";
import { RULES_AS_OF as REGION_ISD_AS_OF } from "@/lib/programmatic/inheritance-tax/regions/state";
import { VALENCIA_SOURCES } from "@/lib/programmatic/inheritance-tax/regions/valencia";
import { RULES_AS_OF as ISD_AS_OF, SOURCES as ISD } from "@/lib/programmatic/inheritance-tax/rules";
import { IPC_SNAPSHOT } from "@/lib/programmatic/ipc/data";
import { INE_LINKS } from "@/lib/programmatic/ipc/series";
import { IPREM_RULES_AS_OF, SOURCES as IPREM } from "@/lib/programmatic/iprem/rules";
import { BOE as ITV_BOE, ITV_RULES_AS_OF } from "@/lib/programmatic/itv/rules";
import { RULES_AS_OF as LOTTERY_AS_OF, SOURCES as LOTTERY } from "@/lib/programmatic/lottery-tax/rules";
import { RULES_AS_OF as MORTGAGE_AS_OF, NORMS as MORTGAGE_NORMS } from "@/lib/programmatic/mortgage/rules";
import { SALARY_RULES_AS_OF, SOURCES as SALARY } from "@/lib/programmatic/net-salary/rules-2026";
import { RULES_AS_OF as PNC_AS_OF, SOURCES as PNC } from "@/lib/programmatic/non-contributory-pension/rules";
import { RULES_AS_OF as LEAVE_AS_OF, SOURCES as LEAVE } from "@/lib/programmatic/paid-leave/rules";
import { NORMS as PENSION_NORMS, OFFICIAL_LINKS as PENSION_LINKS, PENSION_RULES_AS_OF } from "@/lib/programmatic/pensions-2027/rules";
import { RULES_AS_OF as PLUSVALIA_AS_OF, SOURCES as PLUSVALIA } from "@/lib/programmatic/plusvalia/rules";
import { RULES_AS_OF as COSTS_AS_OF, SOURCES as COSTS } from "@/lib/programmatic/purchase-costs/rules";
import { NORMS as RENT_NORMS, OFFICIAL_LINKS as RENT_LINKS, RENT_RULES_AS_OF } from "@/lib/programmatic/rent-update/rules";
import { OFFICIAL_TOOLS as RETIREMENT_TOOLS, RULES_AS_OF as RETIREMENT_AS_OF, SOURCES as RETIREMENT } from "@/lib/programmatic/retirement-age/rules";
import { OFFICIAL_LINKS as SELF_EMPLOYED_LINKS, RULES_AS_OF as SELF_EMPLOYED_AS_OF, SOURCES as SELF_EMPLOYED } from "@/lib/programmatic/self-employed/rules-2026";
import { RULES_AS_OF as SICK_AS_OF, SOURCES as SICK } from "@/lib/programmatic/sick-leave/rules";
import { OFFICIAL_2027, OFFICIAL_2027_READ, SMI_2026, SMI_RULES_AS_OF, boeUrl } from "@/lib/programmatic/smi/rules";
import { RULES_AS_OF as FINES_AS_OF, SOURCES as FINES } from "@/lib/programmatic/traffic-fines/rules";
import { NORMS as LETRAS_NORMS, RULES_AS_OF as LETRAS_AS_OF, URLS as LETRAS_URLS } from "@/lib/programmatic/treasury-bills/rules";
import { SOURCES as SUBSIDY, SUBSIDY_RULES_AS_OF } from "@/lib/programmatic/unemployment-subsidy/rules";
import { RULES_AS_OF as WIDOW_AS_OF, SOURCES as WIDOW } from "@/lib/programmatic/widow-pension/rules";
import { AGE_2026, LEGAL_TEXTS, RULES_AS_OF as WORKING_DAYS_AS_OF } from "@/lib/programmatic/working-days/rules";
import { RULES_AS_OF as ZONA_AS_OF, SOURCES as ZONA } from "@/lib/programmatic/zona-tensionada/rules";

/**
 * The "Font i mètode" block of every calculator (lib/content/source-method.ts,
 * PLA-10K 0.6, 1 Dec 2026). Nothing here is new: each source, rule and URL is
 * the calculator's own, imported from its rules module, and `checkedOn` is the
 * constant its byline already prints. The short rule titles are written here
 * for the block, and `rule()` refuses one whose number ("7/2026") is not in
 * the title the code cites, so a typo cannot ship.
 *
 * `rules: []` marks a page whose code cites no rule (statistics pages: IPC,
 * average salary); tests/source-method.test.ts lists them.
 */

type Cited = { name: string; url: string; ref?: string };

function rule(short: string, src: Cited, published?: string): RuleRef {
  const token = /\d+\/\d{4}/.exec(short)?.[0];
  if (token && !`${src.name} ${src.ref ?? ""}`.includes(token)) throw new Error(`source-method: "${short}" is not the rule cited (${src.name})`);
  return { name: short, url: src.url, ...(published ? { published } : {}) };
}

const link = (name: SourceLink["name"], url: SourceLink["url"]): SourceLink => ({ name, url });

/** ATC pages carry a Catalan URL and a Spanish one (`urlEs`) for the es and en pages. */
const atc = (s: { url: string; urlEs?: string }) => ({ ca: s.url, es: s.urlEs ?? s.url, en: s.urlEs ?? s.url });
/** ATV pages: the Valencian edition (`urlCa`) for the ca page. */
const atv = (s: { url: string; urlCa?: string }) => ({ ca: s.urlCa ?? s.url, es: s.url, en: s.url });

const AEAT = "Agencia Tributaria";
const SS = "Seguridad Social";

const calc = (spec: Omit<SourceMethodSpec, "kind">): SourceMethodSpec => ({ kind: "calculator", ...spec });
const data = (spec: Omit<SourceMethodSpec, "kind">): SourceMethodSpec => ({ kind: "data", ...spec });

const SMI_DECREE = OFFICIAL_2027 ?? SMI_2026;

export const CALC_SOURCE_METHOD: Record<CalculatorId, SourceMethodSpec> = {
  "net-salary": calc({
    sources: [link(`${AEAT}: ${SALARY.algorithm.name.split(".")[0]}`, SALARY.algorithm.url), link("BOE: Orden PJC/297/2026", SALARY.contributions.url)],
    rules: [rule("Orden PJC/297/2026, de 30 de marzo (cotización 2026)", SALARY.contributions), rule("Ley 35/2006, del IRPF", SALARY.lirpfDa61)],
    checkedOn: SALARY_RULES_AS_OF,
    simulator: link({ ca: "Agència Tributària, servei de càlcul de retencions", es: "Agencia Tributaria, servicio de cálculo de retenciones", en: "Tax Agency withholding calculator" }, SALARY.retentionsPage.url),
  }),
  "extra-pay": calc({
    sources: [link("BOE: Estatuto de los Trabajadores", EXTRA_PAY.et.url), link("BOE: Reglamento del IRPF", EXTRA_PAY.rirpf.url)],
    rules: [rule("Real Decreto Legislativo 2/2015 (Estatuto de los Trabajadores), art. 31", EXTRA_PAY.et), rule("Orden PJC/297/2026, de 30 de marzo (cotización 2026)", EXTRA_PAY.orden)],
    checkedOn: EXTRA_PAY_RULES_AS_OF,
    simulator: link({ ca: "Agència Tributària, servei de càlcul de retencions", es: "Agencia Tributaria, servicio de cálculo de retenciones", en: "Tax Agency withholding calculator" }, EXTRA_PAY_LINKS.aeatSimulator),
  }),
  "self-employed": calc({
    sources: [link("BOE: Orden PJC/297/2026", SELF_EMPLOYED.order.url), link(`${SS}: ${SELF_EMPLOYED.ssSystem.name.replace(/^Seguridad Social: /, "")}`, SELF_EMPLOYED.ssSystem.url)],
    rules: [rule("Orden PJC/297/2026, de 30 de marzo (cotización 2026)", SELF_EMPLOYED.order), rule("Real Decreto-ley 13/2022, de 26 de julio", SELF_EMPLOYED.rdl13)],
    checkedOn: SELF_EMPLOYED_AS_OF,
    simulator: link({ ca: "simulador de quotes d'autònoms de la Seguretat Social (Import@ss)", es: "simulador de cuotas de autónomos de la Seguridad Social (Import@ss)", en: "Social Security self-employed contribution simulator (Import@ss)" }, SELF_EMPLOYED_LINKS.simulator),
  }),
  dismissal: calc({
    sources: [link("BOE: Estatuto de los Trabajadores", EMPLOYMENT.et.url)],
    rules: [rule("Real Decreto Legislativo 2/2015 (Estatuto de los Trabajadores), arts. 53 y 56", { name: "RDL 2/2015", url: EMPLOYMENT.etArt56.url }), rule("Ley 35/2006, del IRPF, art. 7.e", { name: EMPLOYMENT.irpf.name, url: EMPLOYMENT.irpf.url })],
    checkedOn: EMPLOYMENT_AS_OF,
  }),
  settlement: calc({
    sources: [link("BOE: Estatuto de los Trabajadores", EMPLOYMENT.et.url)],
    rules: [rule("Real Decreto Legislativo 2/2015 (Estatuto de los Trabajadores), arts. 31, 38 y 49", { name: "RDL 2/2015", url: EMPLOYMENT.etArt49.url })],
    checkedOn: EMPLOYMENT_AS_OF,
  }),
  unemployment: calc({
    sources: [link(`SEPE: ${EMPLOYMENT.sepeContributory.name}`, EMPLOYMENT.sepeContributory.url), link(`SEPE: ${EMPLOYMENT.sepeAmounts.name}`, EMPLOYMENT.sepeAmounts.url)],
    rules: [rule("Real Decreto Legislativo 8/2015 (Ley General de la Seguridad Social), arts. 269 y 270", { name: "RDL 8/2015", url: EMPLOYMENT.lgssArt270.url }), rule("Ley 31/2022, PGE 2023, DA 90ª (IPREM)", EMPLOYMENT.pge2023)],
    checkedOn: EMPLOYMENT_AS_OF,
  }),
  "unemployment-subsidy": calc({
    sources: [link(SUBSIDY.sepeSubsidy.name, SUBSIDY.sepeSubsidy.url), link(SUBSIDY.sepeAmounts.name, SUBSIDY.sepeAmounts.url)],
    rules: [rule("Real Decreto-ley 2/2024, de 21 de mayo", SUBSIDY.rdl2), rule("Ley General de la Seguridad Social (RDL 8/2015), arts. 274 a 282", SUBSIDY.lgss)],
    checkedOn: SUBSIDY_RULES_AS_OF,
  }),
  "sick-leave": calc({
    sources: [link(SICK.ssInfo.name, SICK.ssInfo.url), link("BOE: Ley General de la Seguridad Social", SICK.lgss.url)],
    rules: [rule("Real Decreto-ley 31/2026, de 20 de octubre", SICK.rdl31), rule("Ley General de la Seguridad Social, arts. 169 a 176", SICK.lgss)],
    checkedOn: SICK_AS_OF,
  }),
  "paid-leave": calc({
    sources: [link("BOE: Estatuto de los Trabajadores", LEAVE.et.url), link(LEAVE.ssBirth.name, LEAVE.ssBirth.url)],
    rules: [rule("Real Decreto-ley 42/2026, de 24 de noviembre", LEAVE.rdl42), rule("Estatuto de los Trabajadores, arts. 37, 38, 48 y 48 bis", LEAVE.et)],
    checkedOn: LEAVE_AS_OF,
  }),
  "rent-update": calc({
    sources: [link("BOE: Ley de Arrendamientos Urbanos", RENT_NORMS.lau18.url), link({ ca: "INE: Índex de Referència de Lloguer d'Habitatges (IRAV)", es: "INE: Índice de Referencia de Arrendamientos de Vivienda (IRAV)", en: "INE: housing rent reference index (IRAV)" }, RENT_LINKS.iravPage)],
    rules: [rule("Ley 29/1994, de Arrendamientos Urbanos, art. 18", RENT_NORMS.lau18), rule("Real Decreto-ley 29/2026, disposición final sexta", RENT_NORMS.rdl29Df6)],
    checkedOn: RENT_RULES_AS_OF,
    simulator: link({ ca: "calculadora del Ministeri d'Habitatge", es: "calculadora del Ministerio de Vivienda", en: "Ministry of Housing calculator" }, RENT_LINKS.ministryCalculator),
  }),
  euribor: data({
    sources: [link({ ca: "Banc d'Espanya: tipus d'interès", es: "Banco de España: tipos de interés", en: "Banco de España: interest rates" }, EURIBOR_URLS.bdeTable), link("BOE", EURIBOR_URLS.boeSearch)],
    rules: [rule("Orden EHA/2899/2011, de 28 de octubre, art. 27", { ...EURIBOR_NORMS.orden, url: EURIBOR_URLS.ordenArt27 }), rule("Circular 5/2012, de 27 de junio, del Banco de España", EURIBOR_NORMS.circular)],
    checkedOn: EURIBOR_AS_OF,
  }),
  mortgage: calc({
    sources: [link("BOE: Ley 5/2019", MORTGAGE_NORMS.ley5.url), link({ ca: "Banc d'Espanya: tipus d'interès", es: "Banco de España: tipos de interés", en: "Banco de España: interest rates" }, EURIBOR_URLS.bdeTable)],
    rules: [rule("Ley 5/2019, de 15 de marzo", MORTGAGE_NORMS.ley5), rule("Orden EHA/2899/2011, de 28 de octubre", MORTGAGE_NORMS.orden)],
    checkedOn: MORTGAGE_AS_OF,
  }),
  "home-purchase-tax": calc({
    sources: [link("BOE: texto refundido del ITP y AJD", BOE_TEXTS.trlitp.url), link("BOE: Ley del IVA", BOE_TEXTS.liva.url)],
    rules: [rule("Real Decreto Legislativo 1/1993 (ITP y AJD)", BOE_TEXTS.trlitp), rule("Ley 37/1992, del IVA", BOE_TEXTS.liva)],
    checkedOn: COMMUNITIES_AS_OF,
    note: { ca: "El tipus de cada comunitat surt de la seva llei, citada més avall.", es: "El tipo de cada comunidad sale de su ley, citada más abajo.", en: "Each region's rate comes from its own law, cited further down." },
  }),
  "home-purchase-costs": calc({
    sources: [link("BOE: Arancel de los Notarios", COSTS.notaries.url), link("BOE: Arancel de los Registradores", COSTS.registries.url)],
    rules: [rule("Real Decreto 1426/1989, de 17 de noviembre", COSTS.notaries), rule("Real Decreto 1427/1989, de 17 de noviembre", COSTS.registries)],
    checkedOn: COSTS_AS_OF,
  }),
  plusvalia: calc({
    sources: [link("BOE: Ley Reguladora de las Haciendas Locales", PLUSVALIA.trlrhl.url), link("BOE: Real Decreto-ley 29/2026", PLUSVALIA.rdl29_2026.url)],
    rules: [rule("Real Decreto Legislativo 2/2004, arts. 104 a 110", PLUSVALIA.trlrhl), rule("Real Decreto-ley 29/2026, de 6 de octubre, art. 10", PLUSVALIA.rdl29_2026)],
    checkedOn: PLUSVALIA_AS_OF,
    note: { ca: "Cada ajuntament fixa el seu tipus a l'ordenança fiscal.", es: "Cada ayuntamiento fija su tipo en la ordenanza fiscal.", en: "Each council sets its own rate in its tax bylaw." },
  }),
  "inheritance-tax": calc({
    sources: [link(`DOGC: ${ISD.code.name.split(",")[0]}`, ISD.code.url), link({ ca: "Agència Tributària de Catalunya: herències", es: "Agència Tributària de Catalunya: herencias", en: "Catalan Tax Agency (ATC): inheritances" }, atc(ISD.atcScale))],
    rules: [rule("Decret legislatiu 1/2024, de 12 de març (llibre sisè del Codi tributari de Catalunya)", ISD.code)],
    checkedOn: ISD_AS_OF,
    simulator: link({ ca: "programa d'ajuda de l'ATC (model 650)", es: "programa de ayuda de la ATC (modelo 650)", en: "ATC help program (form 650)" }, atc(ISD.atcHelpProgram)),
  }),
  "inheritance-tax-madrid": calc({
    sources: [link("BOE: Decreto Legislativo 1/2010 (Comunidad de Madrid)", MADRID_SOURCES.law.url), link(`Comunidad de Madrid: ${MADRID_SOURCES.agency.name}`, MADRID_SOURCES.agency.url)],
    rules: [rule("Decreto Legislativo 1/2010, de 21 de octubre, arts. 21 a 26", MADRID_SOURCES.law), rule("Ley 3/2026, de 30 de junio", MADRID_SOURCES.ley3_2026)],
    checkedOn: REGION_ISD_AS_OF,
  }),
  "inheritance-tax-andalucia": calc({
    sources: [link("BOE: Ley 5/2021 (Andalucía)", ANDALUCIA_SOURCES.law.url), link(`Agencia Tributaria de Andalucía: ${ANDALUCIA_SOURCES.agency.name}`, ANDALUCIA_SOURCES.agency.url)],
    rules: [rule("Ley 5/2021, de 20 de octubre, de Tributos Cedidos de Andalucía", ANDALUCIA_SOURCES.law)],
    checkedOn: REGION_ISD_AS_OF,
  }),
  "inheritance-tax-valencia": calc({
    sources: [link("BOE: Ley 13/1997 (Comunitat Valenciana)", VALENCIA_SOURCES.law.url), link(`Agència Tributària Valenciana: ${VALENCIA_SOURCES.agency.name}`, atv(VALENCIA_SOURCES.agency))],
    rules: [rule("Ley 13/1997, de 23 de diciembre, arts. 10 a 12 quáter", VALENCIA_SOURCES.law), rule("Ley 5/2026, de 31 de julio", VALENCIA_SOURCES.ley5_2026)],
    checkedOn: REGION_ISD_AS_OF,
  }),
  "inheritance-tax-by-region": calc({
    sources: [link("BOE: Ley 29/1987", CMP.lisd.url), link(`${AEAT}: ${CMP.aeat.name}`, CMP.aeat.url)],
    rules: [rule("Ley 29/1987, de 18 de diciembre, del Impuesto sobre Sucesiones y Donaciones", CMP.lisd), rule("Ley 22/2009, de 18 de diciembre", CMP.lofca)],
    checkedOn: CMP_AS_OF,
    note: { ca: "Les regles de cada comunitat surten de la seva llei, citada a la taula.", es: "Las reglas de cada comunidad salen de su ley, citada en la tabla.", en: "Each region's rules come from its own law, cited in the table." },
  }),
  "gift-tax-catalonia": calc({
    sources: [link(`DOGC: ${CATALONIA_GIFT_SOURCES.code.name.split(",")[0]}`, CATALONIA_GIFT_SOURCES.code.url), link({ ca: "Agència Tributària de Catalunya: donacions", es: "Agència Tributària de Catalunya: donaciones", en: "Catalan Tax Agency (ATC): gifts" }, atc(CATALONIA_GIFT_SOURCES.atcScale))],
    rules: [rule("Decret legislatiu 1/2024, de 12 de març (llibre sisè del Codi tributari de Catalunya)", CATALONIA_GIFT_SOURCES.code), rule("Decret 414/2011, de 13 de desembre", CATALONIA_GIFT_SOURCES.regulation)],
    checkedOn: GIFT_AS_OF,
  }),
  "gift-tax-madrid": calc({
    sources: [link("BOE: Decreto Legislativo 1/2010 (Comunidad de Madrid)", MADRID_GIFT_SOURCES.law.url), link(`Comunidad de Madrid: ${MADRID_GIFT_SOURCES.agency.name}`, MADRID_GIFT_SOURCES.agency.url)],
    rules: [rule("Decreto Legislativo 1/2010, de 21 de octubre, arts. 22 a 26", MADRID_GIFT_SOURCES.law)],
    checkedOn: GIFT_AS_OF,
  }),
  "gift-tax-andalucia": calc({
    sources: [link("BOE: Ley 5/2021 (Andalucía)", ANDALUCIA_GIFT_SOURCES.law.url), link(`Agencia Tributaria de Andalucía: ${ANDALUCIA_GIFT_SOURCES.agency.name}`, ANDALUCIA_GIFT_SOURCES.agency.url)],
    rules: [rule("Ley 5/2021, de 20 de octubre, de Tributos Cedidos de Andalucía", ANDALUCIA_GIFT_SOURCES.law)],
    checkedOn: GIFT_AS_OF,
  }),
  "gift-tax-valencia": calc({
    sources: [link("BOE: Ley 13/1997 (Comunitat Valenciana)", VALENCIA_GIFT_SOURCES.law.url), link(`Agència Tributària Valenciana: ${VALENCIA_GIFT_SOURCES.agency.name}`, atv(VALENCIA_GIFT_SOURCES.agency))],
    rules: [rule("Ley 13/1997, de 23 de diciembre, arts. 10 bis a 12 quáter", VALENCIA_GIFT_SOURCES.law), rule("Ley 5/2026, de 31 de julio", VALENCIA_GIFT_SOURCES.ley5_2026)],
    checkedOn: GIFT_AS_OF,
  }),
  "zona-tensionada": calc({
    sources: [link(`Ministerio de Vivienda: ${ZONA.mivauZones.name}`, ZONA.mivauZones.url), link(`Generalitat: ${ZONA.gencatLimit.name}`, ZONA.gencatLimit.url)],
    rules: [rule("Ley 12/2023, de 24 de mayo, por el derecho a la vivienda", ZONA.ley12), rule("Ley 29/1994, de Arrendamientos Urbanos", ZONA.lau)],
    checkedOn: ZONA_AS_OF,
  }),
  "pensions-2027": calc({
    sources: [link({ ca: "Seguretat Social: revaloració de les pensions", es: "Seguridad Social: revalorización de las pensiones", en: "Social Security: pension revaluation" }, PENSION_LINKS.ssRevaluation), link("INE: IPC", PENSION_LINKS.ineIpc)],
    rules: [rule("Ley 21/2021, de garantía del poder adquisitivo de las pensiones", PENSION_NORMS.ley21), rule("Real Decreto-ley 3/2026 (revalorización 2026)", PENSION_NORMS.rdl3)],
    checkedOn: PENSION_RULES_AS_OF,
  }),
  "retirement-age": calc({
    sources: [link(`${SS}: ${RETIREMENT.ssRequisitos.name.split(":")[0]}`, RETIREMENT.ssRequisitos.url), link("BOE: Ley General de la Seguridad Social", RETIREMENT.lgss.url)],
    rules: [rule("Real Decreto Legislativo 8/2015 (LGSS), art. 205 y DT 7ª", RETIREMENT.lgss), rule("Ley 21/2021, de 28 de diciembre", RETIREMENT.ley21)],
    checkedOn: RETIREMENT_AS_OF,
    simulator: link({ ca: "simulador de pensió de jubilació de la Seguretat Social", es: "simulador de pensión de jubilación de la Seguridad Social", en: "Social Security retirement pension simulator" }, RETIREMENT_TOOLS.simulator),
  }),
  "widow-pension": calc({
    sources: [link(`${SS}: ${WIDOW.ssWidow.name.split(" (")[0]}`, WIDOW.ssWidow.url), link("BOE: Ley General de la Seguridad Social", WIDOW.lgss.url)],
    rules: [rule("Real Decreto Legislativo 8/2015 (LGSS), arts. 219 a 223", WIDOW.lgss), rule("Real Decreto-ley 31/2026, de 20 de octubre", WIDOW.rdl31), rule("Decreto 3158/1966, art. 31", WIDOW.d3158)],
    checkedOn: WIDOW_AS_OF,
  }),
  "non-contributory-pension": calc({
    sources: [link(`Imserso: ${PNC.imsersoJub.name}`, PNC.imsersoJub.url), link("BOE: Ley General de la Seguridad Social", PNC.lgss.url)],
    rules: [rule("Real Decreto Legislativo 8/2015 (LGSS), arts. 363 a 372", PNC.lgss), rule("Real Decreto 241/2026 (revalorización 2026)", PNC.rd241)],
    checkedOn: PNC_AS_OF,
  }),
  "working-days": calc({
    sources: [link("BOE: Ley 39/2015", LEGAL_TEXTS.art30.url), link("BOE: calendario de días inhábiles de la AGE", AGE_2026.url)],
    rules: [rule("Ley 39/2015, de 1 de octubre, art. 30", { name: LEGAL_TEXTS.art30.cite, url: LEGAL_TEXTS.art30.url }), rule("Resolución de 18 de noviembre de 2025 (días inhábiles 2026)", AGE_2026, AGE_2026.published)],
    checkedOn: WORKING_DAYS_AS_OF,
  }),
  "smi-2027": calc({
    sources: [link(`BOE: ${SMI_DECREE.norm}`, boeUrl(SMI_DECREE)), link("BOE: Real Decreto 126/2026 (SMI 2026)", boeUrl(SMI_2026))],
    rules: [rule(SMI_DECREE.norm, { name: SMI_DECREE.norm, url: boeUrl(SMI_DECREE) }, SMI_DECREE.published), ...(OFFICIAL_2027 ? [rule(SMI_2026.norm, { name: SMI_2026.norm, url: boeUrl(SMI_2026) }, SMI_2026.published)] : [])],
    checkedOn: OFFICIAL_2027 ? OFFICIAL_2027_READ : SMI_RULES_AS_OF,
  }),
  "average-salary": data({
    sources: [link({ ca: "INE: Enquesta Anual d'Estructura Salarial", es: "INE: Encuesta Anual de Estructura Salarial", en: "INE: Annual Wage Structure Survey" }, INE_PAGES.eaes), link({ ca: "INE: Enquesta de Població Activa (decils de salaris)", es: "INE: Encuesta de Población Activa (deciles de salarios)", en: "INE: Labour Force Survey (wage deciles)" }, INE_PAGES.epa)],
    rules: [],
    checkedOn: SALARY_DATA_AS_OF,
    note: { ca: "Són enquestes estadístiques, no una norma: la mitjana descriu el conjunt, no el teu sou.", es: "Son encuestas estadísticas, no una norma: la media describe el conjunto, no tu sueldo.", en: "These are statistical surveys, not a rule: the average describes everyone, not your pay." },
  }),
  ipc: data({
    sources: [link({ ca: "INE: IPC, últimes dades", es: "INE: IPC, últimos datos", en: "INE: CPI, latest data" }, INE_LINKS.latest), link({ ca: "INE: calendari de publicacions", es: "INE: calendario de publicaciones", en: "INE: release calendar" }, INE_LINKS.calendar)],
    rules: [],
    // The committed snapshot's read day; IpcPage replaces it with the render day when the INE's API answered.
    checkedOn: IPC_SNAPSHOT.asOf,
    note: { ca: "Les xifres es llegeixen de l'API de l'INE un cop al dia.", es: "Las cifras se leen de la API del INE una vez al día.", en: "The figures are read from the INE's API once a day." },
  }),
  "treasury-bills": data({
    sources: [link({ ca: "Tresor Públic: Lletres del Tresor", es: "Tesoro Público: Letras del Tesoro", en: "Spanish Treasury: Letras del Tesoro" }, LETRAS_URLS.tesoroLetras), link({ ca: "Tresor Públic: resultats de subhastes", es: "Tesoro Público: resultados de subastas", en: "Spanish Treasury: auction results" }, LETRAS_URLS.tesoroPastResults)],
    rules: [rule("Orden ECM/2/2026, de 9 de enero (Deuda del Estado 2026)", LETRAS_NORMS.orden), rule("Ley 35/2006, del IRPF", LETRAS_NORMS.lirpf)],
    checkedOn: LETRAS_AS_OF,
  }),
  iprem: calc({
    sources: [link(`SEPE: ${IPREM.sepe.name}`, IPREM.sepe.url), link("BOE: Ley 31/2022 (PGE 2023)", IPREM.pge2023.url)],
    rules: [rule("Ley 31/2022, de Presupuestos Generales del Estado para 2023, DA 90ª", IPREM.pge2023), rule("Real Decreto-ley 3/2004, de 25 de junio, art. 2", IPREM.rdl3_2004)],
    checkedOn: IPREM_RULES_AS_OF,
  }),
  "lottery-tax": calc({
    sources: [link("BOE: Ley 35/2006, del IRPF", LOTTERY.lirpf.url), link(`${AEAT}: ${LOTTERY.aeatManual.name.split(":")[0]}`, LOTTERY.aeatManual.url)],
    rules: [rule("Ley 35/2006, del IRPF, disposición adicional 33ª", LOTTERY.lirpf)],
    checkedOn: LOTTERY_AS_OF,
  }),
  itv: calc({
    sources: [link("BOE: Real Decreto 920/2017", ITV_BOE.rd920.url)],
    rules: [rule("Real Decreto 920/2017, de 23 de octubre, art. 6", { ...ITV_BOE.rd920, url: ITV_BOE.rd920art6 })],
    checkedOn: ITV_RULES_AS_OF,
    note: { ca: "Les tarifes surten del butlletí o del departament d'indústria de cada comunitat.", es: "Las tarifas salen del boletín o del departamento de industria de cada comunidad.", en: "Fees come from each region's bulletin or industry department." },
  }),
  "traffic-fines": calc({
    sources: [link(`DGT: ${FINES.dgtFine.name}`, FINES.dgtFine.url), link("BOE: Ley sobre Tráfico", FINES.lsv.url)],
    rules: [rule("Real Decreto Legislativo 6/2015, de 30 de octubre (Ley de Tráfico)", FINES.lsv), rule("Ley 39/2015, de 1 de octubre, arts. 30 y 43", FINES.l39)],
    checkedOn: FINES_AS_OF,
  }),
  "bono-social": calc({
    sources: [link("BOE: Real Decreto 897/2017", BONO.rd897.url), link("BOE: Real Decreto-ley 7/2026", BONO.rdl7.url)],
    rules: [rule("Real Decreto 897/2017, de 6 de octubre", BONO.rd897), rule("Real Decreto-ley 7/2026, de 20 de marzo, arts. 1 y 4", BONO.rdl7, "2026-03-21")],
    checkedOn: BONO_AS_OF,
  }),
};

export function calcSourceMethod(id: CalculatorId): SourceMethodSpec {
  return CALC_SOURCE_METHOD[id];
}

/** Calculators whose code cites no rule: listed by the test and in the report. */
export const CALCULATORS_WITHOUT_RULE: readonly CalculatorId[] = (Object.keys(CALC_SOURCE_METHOD) as CalculatorId[]).filter((id) => CALC_SOURCE_METHOD[id].rules.length === 0);
