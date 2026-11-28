# Radar de tendències: 1 des. 2026 – 30 abr. 2027

Escrit el 28 nov. 2026 (worker 12A, només anàlisi). Dades: Search Console fins al 27 nov. (l'últim dia és parcial), `scripts/snapshot.py rising 7 60`, `gaps 28 80`, `families 28`, `page <slug> 14`, i consultes per regex (query × pàgina, 7 d contra els 7 d anteriors, 28 d per pàgina). El lloc té ~2 mesos: no hi ha dades d'un any per l'altre. Les dates de pic surten del calendari oficial que el repo ja cita i ha verificat (fonts entre parèntesis). No s'hi afegeix cap xifra nova sense font.

**Regla de temps.** La pàgina ha d'estar publicada i indexada **3–4 setmanes abans del pic**. Si el pic és d'aquí a menys de 3 setmanes, només canvis de cos (seccions, FAQ, enllaços), que no tenen finestra.

**Finestres de 28 dies** (`docs/SEO_EXPERIMENTS.md`): títol, descripció, H1 i lead no es toquen si van canviar fa menys de 28 dies. Abans de cada acció de títol, torna-ho a mirar al log.

## 1. Taula de tendències (ordenada per clics esperats × viabilitat)

Columnes: impr. 7 d (Δ contra els 7 d anteriors) · posició · CTR. "Pàg." = la pàgina que Google tria avui.

| # | Tendència | Pic | Publicat abans de | Pàgina nostra i dades | Forat | Finestra |
|---|---|---|---|---|---|---|
| 1 | **Setmana Santa 2027** ("semana santa 2027 catalunya", "setmana santa 2027 catalunya", "pasqua 2027", "quan és setmana santa 2027") | 15–29 mar. 2027 (Divendres Sant 26, Dilluns de Pasqua 29 mar., Ordre EMT/52/2026; vacances escolars 20–29 mar., Ordre EDF/66/2026) | ja publicat; demanda alta des d'ara | `/es/guias/semana-santa-2027-cataluna/` + `/ca/guies/setmana-santa-2027-catalunya/`: 14 d **2.363 impr. a pos. 6,7–7,7 i 0 clics** en els dos caps de família; cues a pos. 2,7–3,5 | El CTR és el problema, no la demanda. "pasqua 2027" (325, +126, pos. 9,4) cau a `/ca/festius/dia/29-marc-2027/` | ES títol 11 nov. → lliure **9 des.**; CA 18 nov. → lliure **16 des.** |
| 2 | **Festius locals 2027 per municipi** ("festivos/calendario laboral <municipi> 2027") | des.–gen. (planificació) i cada festa local | ja publicat; l'ordre DOGC dels festius locals 2027 s'espera a mitjan desembre (entrada 24 nov.) | `/es/festivos/<municipi>/`: família 123k impr./28 d, CTR 1,66 %. 7 d: 6.356 impr. de consultes "…2027" (+50 %). Castelldefels 1,9–2,7, Mataró 2,6–3,2, Reus 2,2–4,1 | Títol actual "¿Hoy o mañana es festivo en X? Festivos 2026 y 2027": la consulta 2027 i "calendario laboral" no surten al principi. "calendario laboral <x> 2027" a pos. 8 (Mataró 49 a 8,2; Reus 48 a 8,2) | Plantilla canviada el 3 nov. → lliure **1 des.** (proposta ja escrita a l'entrada del 18 nov.) |
| 3 | **Vacances de Nadal escolars** ("cuando son las vacaciones de navidad 2026", "cuando dan…", "cuando empiezan…") | 10–22 des. | ja (només cos) | Google envia aquestes consultes d'Espanya a `/es/guias/calendario-escolar-andalucia/` (2.488 impr./28 d, pos. 8,9) i `-madrid/` (pos. 10,3). ~750 impr./7 d en 5 variants, 0 clics | Falta una resposta "per comunitat" al hub `/es/guias/calendario-escolar-espana/` (pos. 13) | cos: lliure |
| 4 | **Reis 2027** ("cabalgata de reyes 2027", "festivo reyes 2027", "cavalcada reis barcelona 2027") | 2–6 gen. 2027 | **10 des.** | `/es/guias/cabalgata-de-reyes-barcelona/`: 14 d 516 impr. a 6,1, CTR 0,4 %; "cuando es la cabalgata…" 105 a 6,2. `/es/festivos/2027/dia/6-enero/` 231 a 9,6 | Horari 2027 del primer pantalla quan l'Ajuntament el publiqui (avui només 2026); pàgina de dia per "festivo reyes 2027" (64, +64, pos. 8,3) | no consta canvi de títol al log: comprovar amb `git log` abans |
| 5 | **Carnaval / Carnestoltes 2027** ("carnaval 2027 catalunya", "carnestoltes 2027", "dijous gras 2027") | 25 gen. – 10 febr. 2027 (dijous gras 4 febr., dimecres de cendra 10 febr.; calculat des de Pasqua 28 mar.) | **10 gen.** | `/ca/tradicions/carnaval-catalunya/`: "carnaval 2027 catalunya" 124 a **2,8** (+111); "carnestoltes 2027" 232 a 8,3, 0,4 % | El títol diu només "Carnaval"; en català s'escriu més "carnestoltes" (auditoria del 25 nov.) | no consta canvi de títol al log: comprovar |
| 6 | **Paga extra i cobrament al desembre** ("cuando se cobra el paro en diciembre 2026", "quan es cobra la paga extra de nadal") | 15–24 des. | ja (cos) | `/es/guias/cuando-se-cobra-paro-pension/`: 115 a 8,7 (+112, consulta nova); `/ca/calculadores/paga-extra/` 6,6; `/es/calculadoras/paga-extra/` 15,1 | La pàgina rep la consulta de desembre però el genèric "cuando se cobra el paro" és a 52. Falta el dia de desembre al primer pantalla, amb la font | cos: lliure |
| 7 | **Pensions 2027** ("subida pensiones 2027", "cuánto suben las pensiones 2027") | 15 des. (IPC definitiu de l'INE, `INE_FINAL_DAY`) i 25 gen. (primera nòmina) | ja (calculadora); dada el **15 des.** | `/es/calculadoras/subida-pensiones-2027/` pos. 9–14, encara poca demanda; CA `pujada-pensions-2027` 8,8 | La demanda arribarà el 15 des.: cal la xifra definitiva el mateix matí | calculadora: cos lliure |
| 8 | **Rebaixes de gener 2027** ("rebajas enero 2027", "cuándo son las rebajas…") | 2–10 gen. | ja (creada 25 nov.) | `/es/guias/rebajas-invierno-cataluna/` 72 impr./28 d a 5,7, demanda que comença (0 → 75/7 d) | Bona posició inicial; només cal seguir | creada 25 nov. → lliure 23 des. |
| 9 | **Calendari laboral 2027 Catalunya** (cap de família) | des.–gen. | ja | `/es/guias/calendario-laboral-cataluna/`: consultes "calendario laboral 2027 cataluña / catalunya" gairebé invisibles (≤2 impr./set., pos. 14–21); la pàgina surt per genèrics a pos. 38–54 | El cap de família no ens veu. Revisar indexació i canonicals abans de tocar text (entrada 8O del 27 nov.: revisió 11 des.) | en finestra fins a l'11 des. |
| 10 | **Fira de Santa Llúcia** (Barcelona) | ara – 23 des. | ja (cos) | "fira santa llucia barcelona 2026" 307 + 154 a 9,2–9,5 (+357); pàg. `/es/mercados-navidad/barcelona/` 11,6 | Respondre "Fira de Santa Llúcia 2026: dates, horari, lloc" al primer pantalla de la fitxa de Barcelona | cos: lliure |
| 11 | **Sant Jordi 2027** (dv. 23 abr.; no és festiu a Catalunya, Ordre EMT/52/2026) | 10–23 abr. | **15 mar.** | **cap pàgina**; només `/es/festivos/dia/23-abril-2027/` (7 impr.) | Pàgina nova amb dada oficial (dia, no festiu, programa municipal quan es publiqui) | nova |
| 12 | **Renda 2026** (campanya IRPF, primavera 2027) | abr.–30 jun. | **1 mar.** (si l'AEAT ha publicat el calendari) | cap guia de campanya; `/es/guias/tramos-irpf-cataluna/` pos. 34 | Guia "Renta 2026: fechas" només quan l'AEAT publiqui les dates (avui no verificat: no s'escriu cap data) | nova |
| 13 | **Canvi d'hora 28 mar. 2027** (el mateix dia que Pasqua) | 20–29 mar. | **1 mar.** | `/ca/guies/canvi-hora-catalunya/` 474 impr./28 d a 7,0; ES `/es/guias/cambio-hora-espana/` a 47,9 | La versió ES no posiciona | revisar log |
| 14 | **Lotería del Niño** (6 gen. 2027, `DRAW_DATE` del repo) | 5–7 gen. | **10 des.** | `/es/comprobar-loteria-nino/` pos. 44 | Comprovador sense posició; la Grossa (`/ca/guies/la-grossa-cap-d-any/`) a 10,6 | revisar log |

Altres senyals curts (ja treballats, només seguiment): pont de desembre (`/es/guias/puente-diciembre-cataluna/`, 13.522 impr./28 d a 6,6; pic 5–8 des., finestra fins al 9 des.), "el 7 de diciembre es festivo en cataluña" (pos. 1,3–1,4), botigues obertes (entrades v1–v4 del 27 nov.), Marató de TV3 ("marató tv3 2026 data" 174 a 8,6, 0 clics).

## 2. Tres candidates a posició 1

Dades de 14 d (14–27 nov.), query × pàgina.

| Candidata | Ara | Què la porta a 1 |
|---|---|---|
| **A. Carnestoltes 2027** (`/ca/tradicions/carnaval-catalunya/`) | "carnaval 2027 catalunya" 124 impr. a 2,8 (+111), "carnestoltes 2027 catalunya" 36 a 2,9, "dates carnaval 2027" 23 a 3,9; ES "carnaval 2027 fechas cataluña" 14 a 2,1 | 1) Títol CA amb "Carnestoltes 2027" al davant ("Carnestoltes 2027 a Catalunya: dates, dijous gras i rues"), si el log confirma que la finestra és lliure. 2) Primer pantalla: una línia amb les tres dates que es busquen (dijous gras 4 febr., dimarts 9, dimecres de cendra 10 febr.) i "no és festiu". 3) FAQ amb "quan és carnestoltes 2027" i "dijous llarder 2027" (85 + 38 impr.). 4) Enllaços des de Setmana Santa 2027 i del dia 10 de febrer. Tot abans del 10 gen. |
| **B. Festius Castelldefels 2027** (`/es/festivos/castelldefels/`) | "festivos castelldefels 2027" 42 a 1,9 (CTR 14 %), "calendario laboral castelldefels 2027" 33 a 2,7 (21 %), "festivos locales…" 4 a 2,2 | 1) **1 des.**: títol de plantilla "Festivos Castelldefels 2027: calendario laboral y fiestas locales" (proposta del 18 nov.; finestra del 3 nov. acabada). 2) El dia que surti l'ordre DOGC de festius locals 2027: ingesta el mateix dia (`holidays:snapshot -- ingest`), "aprobados por el Ayuntamiento" → "DOGC", IndexNow. 3) .ics 2027 i "¿Hay puente?" al primer pantalla (ja hi és des del 8C). |
| **C. Festius Reus 2027** (`/es/festivos/reus/`, `/ca/festius/reus/`) | "festius reus 2027" 26 a 2,3 (CA), "festivos locales reus 2027" 19 a 2,2 (16 %), "festivos reus 2027" 57 a 4,1, "calendario laboral reus 2027" 48 a 8,2 | Igual que B (mateixa plantilla, mateix dia). A més, "calendario laboral" al títol ES treu la consulta de 8,2 cap a la zona 1–3. Mataró va igual (27 a 2,6; 20 a 3,2; "calendario laboral mataro 2027" 49 a 8,2), però la consulta CA "festius mataro 2027" (28 a 4,7) cau a la pàgina ES: cal que la CA rebi enllaços interns en català. |

## 3. Accions amb data

| Fins al | Acció | Pàgines | Tipus |
|---|---|---|---|
| **1 des.** | Títol de plantilla dels municipis amb dies 2027: "Festivos X 2027: calendario laboral y fiestas locales" / "Festius X 2027: calendari laboral i festes locals"; Barcelona manté "hoy" (entrada 18 nov.) | `/es/festivos/<m>/`, `/ca/festius/<m>/` | títol (finestra lliure 1 des.) |
| **2 des.** | "Vacaciones de Navidad 2026 por comunidad" al hub escolar d'Espanya, amb cada data de la seva norma autonòmica i enllaç a cada pàgina; Catalunya 22 des. – 7 gen. (Ordre EDF/66/2026) | `/es/guias/calendario-escolar-espana/` + les 17 pàgines | cos |
| **3 des.** | Fira de Santa Llúcia: dates, horari i lloc al primer pantalla, de la font municipal | `/es/mercados-navidad/barcelona/`, `/ca/fires-de-nadal/barcelona/` | cos |
| **5 des.** | Dia de cobrament del paro i de les pensions al desembre i quan es cobra la paga extra de Nadal, amb font SEPE/Seguretat Social, al primer pantalla | `/es/guias/cuando-se-cobra-paro-pension/`, calculadores `paga-extra` | cos |
| **10 des.** | Reis 2027: horari i recorregut de 2027 quan l'Ajuntament el publiqui (si no, dir "encara no publicat"); FAQ "¿es festivo el 6 de enero de 2027?" amb enllaç a la pàgina de dia | cavalcada ca/es/en, `/es/festivos/2027/dia/6-enero/` | cos |
| **11 des.** | Revisar per què "calendario laboral 2027 cataluña" no ens veu (indexació, canonical, quina URL tria Google) abans de reescriure res | `/es/guias/calendario-laboral-cataluna/` | diagnòstic |
| **15 des. (matí)** | IPC definitiu de novembre (INE) a la calculadora de pensions 2027 el mateix dia | `subida-pensiones-2027` ca/es/en | dada |
| **dia DOGC (mitjan des.)** | Ingesta de l'ordre de festius locals 2027 i canvi "pendent del DOGC" → DOGC a tots els municipis; IndexNow per famílies | festius/festivos | dada |
| **17 des.** | Setmana Santa: prova de títol i descripció per al CTR de 0 % a pos. 7 (ES lliure 9 des., CA 16 des.); "pasqua 2027" ha de ser al títol CA | setmana santa ca/es/en | títol |
| **10 gen.** | Carnestoltes 2027 (candidata A) | carnaval ca/es/en | títol + cos |
| **1 mar.** | Canvi d'hora 28 mar. 2027 (mateix dia que Pasqua) a ca/es/en; guia Renda 2026 només amb el calendari de l'AEAT publicat | canvi-hora, guia nova | cos / nova |
| **15 mar.** | Pàgina nova Sant Jordi 2027 (23 abr., divendres, no festiu) | nova ca/es/en | nova |

## 4. Revisió

Cada dilluns: `snapshot.py rising 7 60` i consultes GSC filtrades per regex de consulta (`includingRegex`: 2027, Nadal, Reis, carnaval, setmana santa; el script d'aquesta anàlisi era temporal i no és al repo). Si una consulta nova supera 100 impr./7 d amb pic d'aquí a més de 3 setmanes, entra a la taula 1. Propera revisió completa: **14 des. 2026**.
