# Hubs permanents de catalunyainfo.com

Inventari del 28 nov 2026, fet a partir de `src/lib/nav/menu.ts`, `src/lib/nav/footer.ts`, l'arbre `src/app` i el sitemap viu (3.355 URL). Totes les URL de les taules retornen **200** al domini canònic `https://www.catalunyainfo.com` (barra final inclosa). El domini sense www respon **308** cap a www, i Search Console escriu les pàgines amb www: per això `hubs.txt` usa `https://www.catalunyainfo.com/...`. Els camins de les taules són relatius a aquest host.

Menú actual (capçalera): Vagues, Festius, Eleccions, Calculadores (ordre segons l'edició) + grup "Més": Calendari escolar, Festius per municipi, Festius 2027 a Espanya, Contacte. Peu: columna "Dades en directe" (Rodalies, llum, benzineres, embassaments, avisos, butà, avui), "El més consultat" (és festiu avui, festius Barcelona, horaris metro, Rodalies R4) i, de l'1 de novembre fins a la finestra nadalenca, Fires de Nadal. "Al menú?" = Menú (capçalera), Peu o No.

## 1. Dades en directe

| Hub | URL ca | URL es | URL en | Al menú? | Què s'actualitza i quan | Notes |
|---|---|---|---|---|---|---|
| Preu de la llum (PVPC) avui i demà | `/ca/preu-llum/` | `/es/precio-luz/` | `/en/electricity-price-spain/` | Peu | Cada hora (preus REE/PVPC); `/dema/`, `/manana/`, `/tomorrow/` quan es publica el dia següent (~20:30) | Fills: `preu-llum/dema/` (dins del prefix, mateix hub). Només 2 URL per idioma |
| Rodalies: incidències i línies | `/ca/rodalies/` | `/es/rodalies/` | `/en/rodalies/` | Peu (hub + R4) | Cada hora; 20 pàgines per idioma (hub + 19 línies R1...RL4) | Prefix cobreix totes les línies. `/rodalies/r4/` també al peu |
| Benzineres / preus de combustible | `/ca/benzineres/` | `/es/gasolineras/` | `/en/fuel-prices-catalonia/` + `/en/fuel-prices-spain/` | Peu | Diari (MITECO); 50 pàgines per idioma (hub + 49 províncies) | En: Catalunya i Espanya són dos prefixos. `/ca/benzineres/provincia/` = `/en/fuel-prices-spain/`; també `/benzineres/comarca/` i `/[lloc]` a l'app |
| Embassaments | `/ca/embassaments/` | `/es/embalses/` | `/en/reservoirs/` | Peu | Diari (ACA); hub + 9 embassaments | Vegeu canibalització amb la guia `embassaments-catalunya-avui` |
| Avisos AEMET i trànsit | `/ca/avisos/` | `/es/avisos/` | `/en/warnings/` | Peu | Cada hora (sitemap 28 nov) | Una URL per idioma |
| Preu de la bombona de butà | `/ca/preu-buta/` | `/es/precio-butano/` | `/en/butane-price-spain/` | Peu | Revisió bimestral (tercer dimarts de gener, març, maig...) | Una URL per idioma |
| Avui a Catalunya | `/ca/avui/` | `/es/hoy/` | `/en/today/` | Peu | Diari | Resum del dia |
| Neu al Pirineu avui | `/ca/guies/neu-pirineu-avui/` | `/es/guias/nieve-pirineo-hoy/` | `/en/guides/snow-pyrenees-today/` | No | Temporada d'hivern, diari | A /guies/ |
| És festiu avui o demà? | `/ca/guies/es-festiu-avui-catalunya/` | `/es/guias/es-festivo-hoy-cataluna/` | `/en/guides/is-today-a-holiday-in-catalonia/` | Peu (El més consultat) | Diari | Compartit amb el hub de festius |
| Embassaments avui (guia) | `/ca/guies/embassaments-catalunya-avui/` | `/es/guias/embalses-cataluna-hoy/` | `/en/guides/catalonia-reservoir-levels/` | No | Diari | Duplica el hub d'embassaments |

Hubs no tractats com a hub: `/ca/guies/temps-barcelona-mes-a-mes/` (climatologia estàtica).

## 2. Eines i calculadores

| Hub | URL ca | URL es | URL en | Al menú? | Què s'actualitza i quan | Notes |
|---|---|---|---|---|---|---|
| Hub de calculadores (40 per idioma) | `/ca/calculadores/` | `/es/calculadoras/` | `/en/calculators/` | Menú (primari, darrer) | Setmanal; cada calculadora s'actualitza quan canvien lleis o índexs (IPC, IPREM, SMI, Euribor, pensions 2027...) | Slugs traduïts: `sou-net`/`sueldo-neto`/`net-salary-spain`, `euribor-avui`/`euribor-hoy`/`euribor-today`, `hipoteca`, `atur`, `finiquito`, `impost-successions-*`, `plusvalua-municipal`, `zona-tensionada`, `multes-transit`, `itv`... Prefix cobreix tots. Euribor i letras: dades diàries/mensuals |

## 3. Detall local amb dades pròpies

| Hub | URL ca | URL es | URL en | Al menú? | Què s'actualitza i quan | Notes |
|---|---|---|---|---|---|---|
| Festius per municipi i data | `/ca/festius/` | `/es/festivos/` | `/en/holidays/` | Menú (Festius per municipi; Festius 2027 a Espanya) | Revisió mensual (festius locals 2026-2027); ~350-400 pàgines/idioma: municipis, `/comarca/`, `/dia/{data}/`, `/2027/` (CCAA, municipis, `ponts`) | Les pàgines `dia/` són per data però formen part del mateix hub permanent (es reutilitzen cada any). `/festius/comarca/` sol no existeix (404); només `comarca/{slug}/`. En té menys pàgines que ca/es |
| Mercats setmanals | `/ca/mercats-setmanals/` | `/es/mercados-semanales/` | `/en/weekly-markets/` | No | Diari (sitemap); hub + 2 ciutats (Vic, Mataró) | Poc contingut encara |
| Fires i mercats de Nadal | `/ca/fires-de-nadal/` | `/es/mercados-navidad/` | `/en/christmas-markets/` | Peu (només finestra de Nadal) | Setmanal a l'estació; 44 pobles/idioma | Estacional. Cada any reutilitza la URL |
| Zona blava (aparcament) | `/ca/zona-blava/` | `/es/zona-azul/` | `/en/blue-zone-parking/` | No | Setmanal; 5 ciutats | Parella amb ZBE |
| ZBE (zones baixes emissions) | `/ca/zbe/` | `/es/zbe/` | `/en/low-emission-zones/` | No | Mensual; 5 ciutats | Parella amb zona blava |
| Festius locals (guia) | `/ca/guies/festius-locals-catalunya/` | `/es/guias/festivos-locales-cataluna/` | `/en/guides/local-holidays-catalonia/` | No | Anual/mensual | Canibalitza amb `/festius/` |
| Calendari escolar (Catalunya i CCAA) | `/ca/guies/calendari-escolar-catalunya/` | `/es/guias/calendario-escolar-cataluna/` | `/en/guides/catalonia-school-calendar/` | Menú (Més) | Anual (curs escolar); 20 guies per idioma | `hubs.txt` llista el prefix `calendari-escolar-` (ca/es) i els 20 slugs en. Slugs en: `madrid-school-calendar`, `spain-school-calendar`... |
| Botigues obertes en festius (Catalunya) | `/ca/guies/botigues-obertes-festius-catalunya/` | `/es/guias/tiendas-abiertas-festivos-cataluna/` | `/en/guides/shops-open-sundays-holidays-catalonia/` | No | Per festiu | Hub de botigues |
| Botigues obertes al desembre (Espanya) | `/ca/guies/botigues-obertes-desembre-espanya/` | `/es/guias/tiendas-abiertas-diciembre-espana/` | `/en/guides/shops-open-december-spain/` | No | Anual, desembre | Estacional |

## 4. Agenda

| Hub | URL ca | URL es | URL en | Al menú? | Què s'actualitza i quan | Notes |
|---|---|---|---|---|---|---|
| Agenda | `/ca/agenda/` | `/es/agenda/` | `/en/events/` | No (secció oculta/buida fins fa poc) | Setmanal | Fills: festival Sitges (anual), `que-fer-aquest-cap-de-setmana-catalunya` (diari). EN: l'article de cap de setmana és a `/en/agenda/...`, però `/en/agenda/` dóna 404 |
| Què fer aquest cap de setmana (article; **fusionat al hub de cap de setmana el 4/12/2026, 308**) | `/ca/agenda/que-fer-aquest-cap-de-setmana-catalunya/` | `/es/agenda/que-hacer-este-fin-de-semana-cataluna/` | `/en/agenda/things-to-do-catalonia-this-weekend/` | No | Diari/setmanal | Dins del prefix d'agenda ca/es; en cal afegir-lo a mà |
| Cap de setmana per zona | `/ca/cap-de-setmana/` | `/es/fin-de-semana/` | `/en/weekend/` | No | Setmanal; hub + 11 zones (Barcelona, Girona, Costa Brava, Pirineu...) | Canibalitza amb l'article d'agenda |
| Bolets: condicions | `/ca/natura/bolets-catalunya-condicions/` | `/es/naturaleza/setas-cataluna-condiciones/` | `/en/nature/mushroom-season-catalonia/` | No | Setmanal a la tardor | Estacional |

## 5. Hubs de servei

| Hub | URL ca | URL es | URL en | Al menú? | Què s'actualitza i quan | Notes |
|---|---|---|---|---|---|---|
| Eleccions: resultats per municipi | `/ca/eleccions/` | `/es/elecciones/` | `/en/elections/` | Menú (primari) | Quan hi ha convocatòria; ~490 pàgines ca, 400 es, 31 en: municipis i `comarca/{slug}/` | Les URL de municipi són dades permanents del hub. `/eleccions/comarca/` sol = 404 |
| Vaga avui Catalunya | `/ca/guies/vaga-avui-catalunya/` | `/es/guias/huelga-hoy-cataluna/` | `/en/guides/strike-barcelona-catalonia-today/` | Menú (primari) | Cada cop que hi ha convocatòria | Hub de vagues del menú |
| Vagues Espanya | `/ca/guies/vagues-espanya/` | `/es/guias/huelgas-espana/` | `/en/guides/strikes-spain/` | No | Quan hi ha convocatòria | Vegeu canibalitzacions: una URL per vaga |
| Resultats eleccions generals | `/ca/guies/resultats-eleccions-generals-catalunya/` | `/es/guias/resultados-elecciones-generales-cataluna/` | `/en/guides/general-election-results-catalonia/` | No | Cada convocatòria | Satèl·lit del hub d'eleccions |
| Resultats eleccions municipals | `/ca/guies/resultats-eleccions-municipals-catalunya/` | `/es/guias/resultados-elecciones-municipales-cataluna/` | `/en/guides/local-election-results-catalonia/` | No | Cada convocatòria | idem |
| Resultats eleccions Parlament | `/ca/guies/resultats-eleccions-parlament-catalunya/` | `/es/guias/resultados-elecciones-parlament-cataluna/` | `/en/guides/catalan-parliament-election-results/` | No | Cada convocatòria | idem |
| Enquestes eleccions generals | `/ca/guies/enquestes-eleccions-generals-catalunya/` | `/es/guias/encuestas-elecciones-generales-cataluna/` | `/en/guides/spain-general-election-polls-catalonia/` | No | Setmanal en campanya | idem |
| Candidats eleccions generals | `/ca/guies/candidats-eleccions-generals-catalunya/` | `/es/guias/candidatos-elecciones-generales-cataluna/` | `/en/guides/spain-general-election-candidates-catalonia/` | No | Fins a la convocatòria | idem |
| Nit electoral i escrutini | `/ca/guies/nit-electoral-resultats-escrutini/` | `/es/guias/noche-electoral-resultados-escrutinio/` | `/en/guides/spain-election-night-results/` | No | La nit electoral | idem |
| Què canvia l'1 de gener | `/ca/guies/que-canvia-1-gener-catalunya/` | `/es/guias/que-cambia-1-enero-cataluna/` | `/en/guides/what-changes-1-january-spain-catalonia/` | No | Anual (pic 28 des-5 gen); relectures 15 i 29 des i 4 gen (BOE, INE, ATM, CNMC) | Nova 4 des 2026 (grup `canvis-gener-2027`). Sense any a l'slug: el 2028 reutilitza la URL |
| Rebaixes d'hivern | `/ca/guies/rebaixes-hivern-catalunya/` | `/es/guias/rebajas-invierno-cataluna/` | `/en/guides/winter-sales-barcelona-catalonia/` | No | Anual (gener) | Sense any a l'slug: bé |
| Trams IRPF / Renda | `/ca/guies/trams-irpf-catalunya/` | `/es/guias/tramos-irpf-cataluna/` | `/en/guides/income-tax-spain-catalonia/` | No | Anual (campanya Renda) | Només un hub; no hi ha hub de campanya de la Renda |
| Loteria de Nadal (guia) | `/ca/guies/loteria-de-nadal/` | `/es/guias/loteria-de-navidad/` | `/en/guides/spanish-christmas-lottery/` | No | Anual, fins al 22 des | Vegeu canibalitzacions |
| La Grossa de Cap d'Any (guia) | `/ca/guies/la-grossa-cap-d-any/` | `/es/guias/la-grossa-fin-de-ano/` | `/en/guides/la-grossa-new-years-eve-lottery/` | No | Anual, 31 des | idem |
| Comprovar loteria de Nadal | `/ca/comprovar-loteria-nadal/` | `/es/comprobar-loteria-navidad/` | `/en/check-spanish-christmas-lottery-ticket/` | No | 22 des (dades del sorteig) | Eina + servei |
| Comprovar La Grossa | `/ca/comprovar-la-grossa-cap-d-any/` | `/es/comprobar-la-grossa-cap-d-any/` | `/en/check-la-grossa-ticket/` | No | 31 des | idem |
| Comprovar loteria del Nen | `/ca/comprovar-loteria-nen/` | `/es/comprobar-loteria-nino/` | `/en/check-el-nino-lottery-ticket/` | No | 6 gen | idem |
| On ha tocat el Gordo | `/ca/on-ha-tocat-la-loteria-de-nadal/` | `/es/donde-ha-tocado-el-gordo/` | `/en/spanish-christmas-lottery-results/` | No | 22 des | idem |
| Canvi d'hora | `/ca/guies/canvi-hora-catalunya/` | `/es/guias/cambio-hora-espana/` | `/en/guides/clock-change-spain/` | No | Març i octubre | Hub permanent bo |
| Setmana Santa 2027 | `/ca/guies/setmana-santa-2027-catalunya/` | `/es/guias/semana-santa-2027-cataluna/` | `/en/guides/easter-2027-catalonia/` | No | Anual | L'any és a l'slug: l'any vinent caldrà nova URL o redirecció |
| Ponts 2027 | `/ca/guies/ponts-2027-catalunya/` | `/es/guias/puentes-2027-cataluna/` | `/en/guides/long-weekends-2027-catalonia/` | No | Anual | Any a l'slug; també `festius/2027/ponts/` |
| Calendari laboral | `/ca/guies/calendari-laboral-catalunya/` | `/es/guias/calendario-laboral-cataluna/` | `/en/guides/catalonia-public-holidays/` | Menú (Festius) | Anual | Pàgina amb més impressions de festius |
| Pont de desembre | `/ca/guies/pont-desembre-catalunya/` | `/es/guias/puente-diciembre-cataluna/` | `/en/guides/december-long-weekend-catalonia/` | No | Anual, nov-des | Estacional; també `pont-desembre-espanya` |
| Nadal a Barcelona | `/ca/guies/nadal-a-barcelona/` | `/es/guias/navidad-en-barcelona/` | `/en/guides/christmas-in-barcelona/` | No | Anual, des | Estacional |
| Cap d'Any a Barcelona | `/ca/guies/cap-d-any-barcelona/` | `/es/guias/nochevieja-barcelona/` | `/en/guides/new-years-eve-barcelona/` | No | Anual, 31 des | Estacional |
| Cavalcada de Reis | `/ca/guies/cavalcada-de-reis-barcelona/` | `/es/guias/cabalgata-de-reyes-barcelona/` | `/en/guides/three-kings-parade-barcelona/` | No | Anual, gen | Estacional |
| Quan es cobra atur i pensió | `/ca/guies/quan-es-cobra-atur-pensio/` | `/es/guias/cuando-se-cobra-paro-pension/` | `/en/guides/unemployment-benefit-pension-payment-dates-spain/` | No | Mensual | Calendari de pagaments |

## 6. Explicadors (només prefixos de secció)

Atenció: les arrels d'aquestes seccions (`/ca/escapades/`, etc.) retornen **404** (no hi ha pàgina índex); només existeixen els articles fills. Els prefixos serveixen igualment per a `startswith`, però no són pàgines visitables.

| Secció | ca | es | en |
|---|---|---|---|
| Escapades | `/ca/escapades/` | `/es/escapadas/` | `/en/day-trips/` |
| Destinacions | `/ca/destinacions/` | `/es/destinos/` | `/en/destinations/` |
| Tradicions | `/ca/tradicions/` | `/es/tradiciones/` | `/en/traditions/` |
| Pobles | `/ca/pobles/` | `/es/pueblos/` | `/en/villages/` |
| Llocs | `/ca/llocs/` | `/es/lugares/` | `/en/places/` |
| Cultura | `/ca/cultura/` | `/es/cultura/` | `/en/culture/` |
| Gastronomia | `/ca/gastronomia/` | `/es/gastronomia/` | `/en/food/` |
| Plans | `/ca/plans/` | `/es/planes/` | `/en/things-to-do/` |
| Barcelona | `/ca/barcelona/` | `/es/barcelona/` | `/en/barcelona/` |

`/ca/guies/` (~98 guies/idioma) **no** és a `hubs.txt`: barreja guies perennes (horaris del metro, NIE, targeta sanitària, ZBE per a estrangers, aparcar a Barcelona) amb vagues datades i pàgines d'esdeveniment. Les guies que sí són hubs es llisten una a una a les seccions 1-5.

## Temes recurrents sense hub permanent

| Tema | Situació actual |
|---|---|
| Vagues | Hub `vaga-avui-catalunya` + `vagues-espanya`, però també una URL per vaga: `vaga-19-novembre`, `vaga-20-novembre`, `vaga-23-novembre`, `vaga-26-novembre`, `vaga-trens-17-novembre`, `vaga-general-11-novembre`, `vaga-general-11-novembre-espanya`, `vaga-educacio-novembre`, `vaga-renfe-rodalies-novembre` (es: `huelga-*`) |
| Eleccions generals | Hub `/eleccions/` (resultats per municipi) + 8 guies separades |
| Rebaixes | Només `rebaixes-hivern-catalunya`; no hi ha URL de rebaixes d'estiu |
| Renda (campanya IRPF) | Només `trams-irpf-catalunya`; sense hub de campanya (calendari, borrador, devolucions) |
| Loteria | `loteria-de-nadal`, `la-grossa-cap-d-any` i 4 URL d'eina (`comprovar-*`, `on-ha-tocat-*`); sense hub unificat ni Loteria del Nen en guia |
| Canvi d'hora | `canvi-hora-catalunya` (OK, hub) |
| Setmana Santa i ponts | Any a l'slug: `setmana-santa-2027-catalunya`, `ponts-2027-catalunya` |
| PAU / selectivitat, preinscripció | Cap URL al sitemap |
| Sant Joan, Diada, Sant Jordi, Castanyada | Només `tradicions/castanyada-catalunya`; `carnaval-catalunya`, `calcotada-*`, `pessebres-vivents-*`, `tradicions-de-nadal-catalunya` a `/tradicions/` (sense hub per festa) |
| Preu de la llum | Dos fills (`preu-llum/`, `preu-llum/dema/`), cap històric ni "hores més barates" |
| Festius locals | Vegeu sota; el hub existeix (`/festius/`) |
| Gran Recapte, La Marató, encesa de llums | Guies d'un sol ús (`gran-recapte-aliments`, `la-marato-tv3-3cat`, `encesa-llums-nadal-barcelona`) |
| Temps / AEMET | Només `/avisos/` (alertes); sense previsió |
| Metro i transport | `horaris-metro-barcelona`, `targetes-transport-barcelona`, `l2-metro-tall-la-pau-gorg` com a guies |

## Possibles canibalitzacions

- **Vagues**: hub `vaga-avui-catalunya` + `vagues-espanya` + les URL d'esdeveniment (llistades més amunt, ca/es/en). No són a `hubs.txt`.
- **Embassaments**: `/embassaments/` (hub) contra `guies/embassaments-catalunya-avui/`.
- **Festius**: `/festius/` + `/festius/barcelona/` + `guies/festius-locals-catalunya/` + `guies/es-festiu-avui-catalunya/` + `guies/calendari-laboral-catalunya/` + `festius/2027/`.
- **Cap de setmana**: `/agenda/que-fer-aquest-cap-de-setmana-catalunya/` contra `/cap-de-setmana/` (i `/cap-de-setmana/barcelona/`).
- **Loteria**: guia `loteria-de-nadal` / `on-ha-tocat-la-loteria-de-nadal` / `comprovar-loteria-nadal`; igual per La Grossa.
- **Calendari escolar**: `calendari-escolar-catalunya` contra `dies-lliure-disposicio-escoles`.
- **Nadal**: `fires-de-nadal` contra `tradicions/mercats-de-nadal-catalunya`; `nadal-a-barcelona` i `barcelona-al-desembre`.
- **Botigues obertes**: `botigues-obertes-festius-catalunya` contra `botigues-obertes-desembre-espanya`.
- **Preu de la llum**: només a `/preu-llum/`, i `/ca/calculadores/bo-social-electric/` toca el mateix intent.
