# Title calendar — the 15 locked pages (lot 34, action 6)

Written 3 Dec 2026 by worker 34C (ci-demanda + ci-edicio) from the 3 Dec audit (`informes/2026-12-03-auditoria.md`, "Bloquejats").
**Nothing here is live.** No title, description, H1 or lead was changed in code. Each row is a proposal for the head to apply on or after the unlock date, one URL at a time, logged in `docs/SEO_EXPERIMENTS.md` like any other change.

## Why this calendar

On date queries ("cuándo es el puente de la Purísima", "quan comencen les vacances de Nadal") Google prints the date itself on the results page. Our titles repeat that date, so the click adds nothing: "cuando es el puente de la purisima" sits at position 2.3 with 1.8 % CTR, "¿cuándo es el puente de la purísima?" at 3.2 with 0 %. The audit puts date queries at position 4-10 at 0.72 % CTR against 2.13 % for everything else.

Every proposal below follows four rules:
1. It **promises what Google's own answer does not give**: what to do with the date (which day to book), a per-town or per-province list, a calculator result, today's status.
2. **Every figure is on the live page today** (read 3 Dec 2026, `curl https://www.catalunyainfo.com<path>`). No number appears that the body does not already state.
3. Title ≤ 60 characters, description ≤ 155 (counted).
4. **If the page's peak is over before the unlock date**, the proposal moves to the evergreen 2027 angle, and only when the body already carries the 2027 fact.

## How the data was taken

- **Unlock date:** `python3 -I scripts/seo_window.py --log docs/SEO_EXPERIMENTS.md --git <paths>` (3 Dec). Two dates were false positives. I re-ran them against the log cut before the entry that caused each one:
  - `/ca/calculadores/premis-loteria/`: the tool gives 30/12 from the 31B municipal-tax entry, but the real date is **17/12**.
  - `/ca/guies/pont-desembre-espanya/`: the tool gives 31/12 from 33A, which says "no title, meta description, H1 or lead text changed". The real date is **4/12**.
  The head should still log the reason if it uses the earlier date.
- **GSC:** `snapshot.py page <path> 28`, window 6 Nov–2 Dec. Each row shows clicks / impressions / CTR / impression-weighted position, then the top queries.
- **SERP:** WebSearch for the top query on 3 Dec. Results are US-based, not geolocated, and text only, so **AI Overviews and Google's direct-answer boxes cannot be seen from this tool**. When a row says "Google answers the date", that is inferred from GSC: positions 2-5 with CTR near 0 %.
- **Read dates:** +14 and +28 days from the day the change goes live. GSC lags 2-3 days, so run the read 3 days later.

## Experiment: do not touch (top-3 portfolio, `config/top3-portfolio.json`)

These locked pages carry portfolio queries or P5 pairs. Their snippets stay frozen until the portfolio's day-28 read (data to 30/12, read on **2/1/2027**). After that read, a new proposal can be written from its result.

| URL | Unlocks (28-day rule) | Live title (3 Dec) | Why frozen |
|---|---|---|---|
| /es/guias/tiendas-abiertas-festivos-cataluna/ | 27/12 | Tiendas abiertas domingos y festivos, Cataluña, dic. 2026 | portfolio query "tiendas abiertas domingo barcelona" |
| /es/guias/aparcar-barcelona-zona-azul-verde/ | 29/12 | Horario zona azul y verde Barcelona por días: ¿se paga hoy? | portfolio query "zona verde trinitat vella" |
| /ca/guies/aparcar-barcelona-zona-blava-verda/ | 23/12 | Zona blava i verda Barcelona 2026: horari, dissabte i preu | portfolio query "preu zona blava barcelona" |
| /ca/guies/setmana-santa-2027-catalunya/ | 16/12 | Setmana Santa 2027 a Catalunya: festius 26 i 29 de març | P5 treatment |
| /es/guias/semana-santa-2027-cataluna/ | 19/12 | Semana Santa 2027 en Cataluña: festivos 26 y 29 de marzo | P5 control |

---

## 1. December bridge, Catalonia: pont / puente / long weekend (2027 angle)

| | ca `/ca/guies/pont-desembre-catalunya/` | es `/es/guias/puente-diciembre-cataluna/` | en `/en/guides/december-long-weekend-catalonia/` |
|---|---|---|---|
| Unlock | 27/12 (**change on 29/12 with es**) | 29/12 | 27/12 (**change on 29/12 with es**) |
| Live title | Pont de la Puríssima 2026 a Catalunya: festiu dimarts 8 | Puente de la Purísima 2026 en Cataluña: festivo el martes 8 | December long weekend 2026, Catalonia: holiday Tuesday 8 |
| Live description | Dimarts 8 de desembre és festiu a tot Catalunya; dilluns 7, només en 43 municipis. Taula dia a dia, quin dia demanar, escola i trànsit. | El martes 8 de diciembre es festivo en toda Cataluña; el lunes 7, solo en 43 municipios. Tabla día a día, qué día pedir, colegios y tráfico. | Tuesday 8 December is a public holiday across Catalonia; Monday 7, only in 43 towns. Day-by-day table, which day to take off, schools and traffic. |
| GSC 28 d | 60 / 8,308 / 0.7 % / 6.5 — "pont de la purissima 2026" 1/2,201 at 6.2; "pont de desembre 2026" 2/942 at 8.0 | 419 / 36,590 / 1.1 % / 5.5 — "puente de la purisima 2026" 8/3,971 at 5.0; "puente purisima 2026" 9/2,450 at 4.5; "cuando es el puente de la purisima" 26/1,425 at 2.3; "¿cuándo es el puente de la purísima?" 0/643 at 3.2 | 4 / 461 / 0.9 % / 4.4 (no query above 1 impression) |
| **Proposed title** | Pont de la Puríssima 2027: 5 dies seguits demanant el dia 7 (59) | Puente de la Purísima 2027 en Cataluña: 5 días pidiendo el 7 (60) | December long weekend 2027, Catalonia: 5 days for 1 off (55) |
| **Proposed description** | El 2027 el 6 de desembre cau en dilluns i el 8 en dimecres: demanant el dimarts 7 tindràs 5 dies seguits. I tots els ponts del 2027 a Catalunya. (144) | En 2027 el 6 de diciembre cae en lunes y el 8 en miércoles: pidiendo el martes 7 tendrás 5 días seguidos. Y todos los puentes de 2027 en Cataluña. (146) | In 2027, 6 December falls on a Monday and the 8th on a Wednesday: take Tuesday 7 off and get 5 days in a row. Plus every 2027 long weekend in Catalonia. (152) |
| Reads | 12/1 and 26/1 | 12/1 and 26/1 | 12/1 and 26/1 |

- **SERP ("puente de la purísima 2026 Cataluña", 3 Dec):** es.ara.cat has the labour calendar and a weather piece. femturisme.cat has fairs and getaways. beteve.cat and idealista have the calendar. The engine's own summary already gives "del 5 al 8 de diciembre". None of these says which day to book in 2027.
- **Source on the page today:** ca line "El 2027 el pont torna: el 6 de desembre cau en dilluns i el 8, en dimecres, de manera que demanant el 7 tindràs 5 dies seguits". The es and en pages carry the same sentence. Checked: 6/12/2027 is a Monday, 7 a Tuesday and 8 a Wednesday.
- **Must ship together (same change, same day):**
  - The H1 and the lead move to 2027.
  - The 2026 day-by-day table stays below under an "El pont del 2026" heading.
  - The "43 municipis" line becomes past tense.
  - A date guard is added.
  The H1 and lead are under the same 28-day rule, so title, description, H1 and lead change once, together. Without the body change the title would not match the page, and Google would rewrite it.
- **Hypothesis:** from 9 Dec the 2026 queries drop to almost nothing. A 2026 title then wastes the URL's authority for 11 months. A 2027 title that promises the booking trick (something Google's date box does not give) catches early planners for "pont desembre 2027" and "puente purísima 2027". Expect small absolute numbers. Success = the URL keeps ≥ 50 % of its January 2026-query impressions **and** reaches position ≤ 5 for any "2027" bridge query by 24/1.
- **Cannibalisation guard:** `/ca/guies/ponts-2027-catalunya/` and `/es/guias/puentes-2027-cataluna/` own "ponts/puentes 2027". This title is only about the December bridge and links to them. Do not add "ponts del 2027" to the title.

## 2. December bridge, Spain (2027 angle)

| | es `/es/guias/puente-diciembre-espana/` | ca `/ca/guies/pont-desembre-espanya/` | en `/en/guides/december-holidays-spain/` |
|---|---|---|---|
| Unlock | 29/12 | real 4/12 (tool 31/12, false positive); **change on 29/12 with es** | 24/12; **change on 29/12 with es** |
| Live title | ¿Es festivo el 7 de diciembre de 2026? Sí, en 9 comunidades | Pont de desembre 2026: dilluns 7 festiu en 9 comunitats | Is 7 December 2026 a holiday in Spain? Yes, in 9 regions |
| Live description | El lunes 7 de diciembre de 2026 es festivo en Andalucía, Aragón, Asturias, Cantabria, Castilla y León, Extremadura, Madrid, Murcia, La Rioja y Melilla. | El dilluns 7 de desembre de 2026 és festiu a Andalusia, Aragó, Astúries, Cantàbria, Castella i Lleó, Extremadura, Madrid, Múrcia, la Rioja i Melilla. | Monday 7 December 2026 is a public holiday in Andalusia, Aragon, Asturias, Cantabria, Castile and León, Extremadura, Madrid, Murcia, La Rioja and Melilla. |
| GSC 28 d | 520 / 26,457 / 2.0 % / 8.2 — "en que comunidades es festivo el 7 de diciembre de 2026" 57/4,095 at 8.2; "donde es festivo el 7 de diciembre de 2026" 48/761 at 6.7 (6.3 %) | 15 / 820 / 1.8 % / 5.3 — "pont de desembre 2026" 0/40 at 8.7 | 29 / 1,550 / 1.9 % / 4.8 — "7 december holiday spain" 1/22 at 4.5; "is december 7 a holiday in spain" 0/15 at 6.6 |
| **Proposed title** | Puente de diciembre 2027 en España: del 4 al 8 pidiendo el 7 (60) | Pont de desembre 2027 a Espanya: 5 dies demanant el dia 7 (57) | December 2027 in Spain: 6th and 8th off, take the 7th (53) |
| **Proposed description** | En 2027 el 6 de diciembre cae en lunes y el 8 en miércoles, festivos en toda España: pidiendo el 7 salen 5 días, del 4 al 8. Navidad y Reyes por comunidad. (155) | El 2027 el 6 de desembre cau en dilluns i el 8 en dimecres, festius a tot Espanya: demanant el 7 surten 5 dies seguits. Nadal i Reis per comunitat. (147) | In 2027, 6 December is a Monday and the 8th a Wednesday, both holidays across Spain: take the 7th off for 5 days. Christmas and Epiphany by region. (147) |
| Reads | 12/1 and 26/1 | 12/1 and 26/1 | 12/1 and 26/1 |

- **SERP ("en qué comunidades es festivo el 7 de diciembre de 2026", 3 Dec):**
  - sage.com, elderecho.com and democrata.es (two articles) list the 9 communities plus Melilla.
  - The engine summary answers the list itself, and notes that some calendar sites (Wolters Kluwer) wrongly add Cataluña, Galicia and Navarra.
  - Our edge is a list read in the BOE and the regional bulletins. That only matters until 8 Dec.
- **Source on the page today:**
  - es: "en 2027 el 6 de diciembre cae en lunes y el 8 en miércoles, los dos festivos en toda España, y pidiendo el 7 salen 5 días seguidos, del 4 al 8 de diciembre de 2027".
  - ca: "El 2027 el pont és per a tothom: … demanant el 7 surten 5 dies seguits". Its title has no "del 4 al 8" because the ca body does not say it.
  - en: "in 2027, 6 December is a Monday and the 8th a Wednesday, both national holidays, so taking the 7th off gives 5 days in a row".
- **Why 2027 and not Reyes for es/ca:** `/es/festivos/dia/6-enero-2027/` (200) owns Reyes. A Reyes title here would compete with it.
- **Why en waits from 24/12 to 29/12:** so the three languages switch on one day and one read covers them.
- **Must ship together:** the 2027 sentence moves into the lead and the H1 ("Puente de diciembre 2027 en España…"). The 2026 community table stays below as "El puente de 2026". Add a date guard.
- **Hypothesis:** many queries carry no year ("is december 7 a holiday in spain", "festivos puente diciembre"). After 8 Dec the 2026 answer is stale. A title that answers next December (6th and 8th are holidays, book the 7th) keeps those year-less queries clickable. Success = CTR on year-less queries ≥ 2 % at position ≤ 8 by 26/1.

## 3. Lottery prize tax calculator

| | es `/es/calculadoras/premios-loteria/` | ca `/ca/calculadores/premis-loteria/` | en `/en/calculators/spain-lottery-prize-tax/` |
|---|---|---|---|
| Unlock | 25/12 (log entry 27/11 classed "?", conservative) | real 17/12 (tool 30/12, false positive); **change on 23/12** | 17/12; **change on 23/12** |
| Live title | Calculadora de premios de lotería: cuánto se queda Hacienda | Calculadora de premis de loteria: quant se'n queda Hisenda | Spanish lottery prize tax calculator: El Gordo after tax |
| Live description | Un décimo del Gordo (400.000 €) paga 72.000 € a Hacienda y cobras 328.000 €. Calcula tu premio o participación: 40.000 € exentos por décimo. | Un dècim del Gordo (400.000 €) paga 72.000 € a Hisenda i en cobres 328.000 €. Calcula el teu premi o participació: 40.000 € exempts per dècim. | One El Gordo décimo (€400,000) pays €72,000 in tax and you keep €328,000. Work out your prize or share: €40,000 tax-free per décimo. |
| GSC 28 d | 324 / 19,138 / 1.7 % / 6.4 — "si me tocan 30.000 euros cuánto se queda hacienda" 2/109 at 7.2; "cuanto te toca del gordo si juegas 4 euros" 3/21 at 2.4 | 5 / 388 / 1.3 % / 5.1 | 1 / 210 / 0.5 % / 8.7 |
| **Proposed title** | Premio del Niño o la Grossa: cuánto se queda Hacienda (53) | La Grossa i el Nen: quant se'n queda Hisenda del premi (54) | Spanish lottery tax: El Niño and La Grossa prizes after tax (59) |
| **Proposed description** | El primer premio del Niño (200.000 € por décimo) paga 32.000 € a Hacienda y cobras 168.000 €. Calcula cualquier premio o participación: 40.000 € exentos. (153) | El primer premi de La Grossa (200.000 € per bitllet de 10 €) paga 32.000 € a Hisenda i en cobres 168.000 €. Calcula qualsevol premi: 40.000 € exempts. (150) | El Niño's first prize (€200,000 per décimo) pays €32,000 in tax and you keep €168,000. Work out any prize or share: the first €40,000 is tax-free. (146) |
| Reads | 8/1 and 22/1 | 6/1 and 20/1 | 6/1 and 20/1 |

- **SERP ("si me tocan 30.000 euros cuánto se queda hacienda lotería", 3 Dec):**
  - taxfix.com, iberley.es, bankinter.com (it also has a calculator), caixabank.com and idealista.
  - The engine summary answers on its own: "Hacienda no se queda nada, está por debajo de 40.000 €". That explains a 1.8 % CTR at position 7.
  - Bankinter is the only rival with a calculator.
- **Source on the page today:**
  - es table: "Primer premio de El Niño 2027 · 200.000 € · 32.000 € · 168.000 €".
  - The Grossa paragraph says "200.000 € por billete, que pagan 32.000 € y dejan 168.000 €".
  - ca: "Primer premi del Nen", with the same figures. en: €32,000 and €168,000.
- **Why not before 22/12:** the Gordo peak (draw on 22/12) is the page's largest. The Gordo title stays until the day after the draw.
- **Hypothesis:** from 23/12 the Gordo answer is everywhere. The remaining demand is La Grossa (31/12) and El Niño (6/1). Nobody in the SERP gives those nets in the snippet. Success = CTR ≥ 3 % from 23/12 to 6/1 on "niño/grossa + hacienda/hisenda" queries.
- **Second step:** from ~3/2 (28 days later) the title goes back to the general "cuánto se queda Hacienda" form for the rest of the year. Write that as a separate hypothesis.

## 4. Catalan school calendar

| | ca `/ca/guies/calendari-escolar-catalunya/` | es `/es/guias/calendario-escolar-cataluna/` | en `/en/guides/catalonia-school-calendar/` |
|---|---|---|---|
| Unlock | 29/12 | 29/12 | 29/12 |
| Live title | Calendari escolar 2026-2027: festius i lliure disposició | Calendario escolar 2026-27 Cataluña: Navidad 22/12-7/1 | Catalonia school calendar 2026-27: Christmas 22 Dec–7 Jan |
| Live description | Pròxim festiu escolar: dimarts 8 de desembre. Nadal: del 22 de desembre al 7 de gener. Setmana Santa: del 20 al 29 de març. | Próximo festivo escolar: martes 8 de diciembre. Navidad: del 22 de diciembre al 7 de enero. Semana Santa: del 20 al 29 de marzo. | Next day off for all schools: Tuesday 8 December. Christmas: 22 December to 7 January. Easter: 20 to 29 March. Free-choice days and local holidays. |
| GSC 28 d | 21 / 5,763 / 0.4 % / 6.2 — "quan comencen les vacances de nadal" 0/31 at 5.4; "quin dia comencen les vacances de nadal" 0/17 at 5.7 | 5 / 3,165 / 0.2 % / 12.4 — "hoy hay colegio en cataluña" 0/47 at 7.4 | 6 / 793 / 0.8 % / 5.9 |
| **Proposed title** | Calendari escolar 2026-27: tornada el 8 de gener i festius (58) | ¿Hay colegio hoy en Cataluña? Calendario escolar 2026-27 (56) | Catalonia school calendar 2026-27: back on Friday 8 January (59) |
| **Proposed description** | Es torna a l'escola el divendres 8 de gener. Setmana Santa: del 20 al 29 de març. Trimestres, festius i els dies de lliure disposició del teu municipi. (151) | Hoy, mañana y todo el curso: vuelta a clase el viernes 8 de enero, Semana Santa del 20 al 29 de marzo, festivos y días de libre disposición por municipio. (154) | Schools reopen on Friday 8 January after Christmas. Easter: 20 to 29 March. Term dates, holidays and the free-choice days in your town. (135) |
| Reads | 12/1 and 26/1 | 12/1 and 26/1 | 12/1 and 26/1 |

- **SERP ("quan comencen les vacances de nadal escoles Catalunya 2026", 3 Dec):** 3cat.cat (2026-27 calendar news), beteve.cat (calendar article) and the Paeria PDF of Ordre EDF/66/2026. The engine summary gives "22 de desembre al 7 de gener". So the Christmas dates are a solved query, and our 0.4 % CTR shows it.
- **Source on the page today:**
  - ca: "es torna a l'escola el divendres 8 de gener de 2027". The H2 "Dies de lliure disposició i festius locals" links to the per-town list.
  - es: the live line "Hoy, jueves 3 de diciembre: día lectivo en el calendario general" and "se vuelve al cole el viernes 8 de enero de 2027".
  - en: "children go back to school on Friday 8 January 2027".
- **Hypothesis:** after 22/12 the question changes to "when do they go back?". Classes resume on a Friday, which is unusual and worth stating. Google's box gives the holiday range, not the return day or the per-town free days. The es page already answers "hoy" every day, which a static SERP box cannot. Success: ca/en CTR ≥ 1.5 % and es position ≤ 9 on "hay colegio hoy/mañana" queries by 26/1.

## 5. Strike hub: vaga avui / huelga hoy / strike today

| | es `/es/guias/huelga-hoy-cataluna/` | ca `/ca/guies/vaga-avui-catalunya/` | en `/en/guides/strike-barcelona-catalonia-today/` |
|---|---|---|---|
| Unlock | 26/12 | 26/12 | 26/12 |
| Live title | Huelga hoy y mañana en Cataluña: qué funciona y calendario | Vaga avui i demà a Catalunya: què funciona i serveis mínims | Barcelona strike today: trains, metro and what runs |
| Live description (generated, `src/lib/content/batch02/strikes.ts`) | Huelgas: médicos desde el 28 de octubre. Qué funciona hoy y servicios mínimos. (78) | Vagues: metges des del 28 d'octubre. Què funciona avui i serveis mínims oficials. (81) | Strikes: doctors since 28 October. What runs in Barcelona today and official minimum services. (94) |
| GSC 28 d | 1,082 / 89,276 / 1.2 % / 7.7 — "vaga mañana en cataluña" 3/1,578 at 8.7; "mañana hay huelga" 6/1,309 at 8.4; "huelga mañana" 1/867 at 8.3 | 128 / 7,896 / 1.6 % / 6.8 — "vaga dema" 1/39 at 9.0 | 8 / 289 / 2.8 % / 6.9 |
| **Proposed title** | ¿Hay huelga mañana en Cataluña? Hoy, mañana y qué funciona (58) | Hi ha vaga demà a Catalunya? Avui, demà i què funciona (54) | Barcelona strike today or tomorrow? Trains, metro, what runs (60) |
| **Proposed description (template; the last sentence is the generator's live slot)** | ¿Hay huelga mañana? Día a día de esta semana en Cataluña, qué funciona y los servicios mínimos oficiales. Ahora: médicos desde el 28 de octubre. (144) | Hi ha vaga demà? Dia a dia d'aquesta setmana a Catalunya, què funciona i els serveis mínims oficials. Ara: metges des del 28 d'octubre. (135) | Strike today or tomorrow? Day by day this week in Barcelona and Catalonia, what runs and official minimum services. Now: doctors since 28 October. (146) |
| Reads | 9/1 and 23/1 | 9/1 and 23/1 | 9/1 and 23/1 |

- **SERP ("mañana hay huelga Cataluña", 3 Dec):**
  - Old pieces only: elsaltodiario (11N general strike), larepublica.co, ultimahora 2017, eldiario 2019, and others.
  - Nothing answers "mañana". Here Google has no date box, so the low CTR comes from position (8+) and from a description of 78 characters.
  - Top 3 for "vaga avui catalunya" and "huelga hoy cataluña" was already done on 3 Dec (33A entry): elnacional live blogs, the govern.cat note and laciutat. None answers "today".
- **Source on the page today:** the H2s "Hi ha vaga demà a Catalunya?" and "Dia a dia: hi ha vaga del dimecres 2 al dissabte 5 de desembre?", plus the generated "metges des del 28 d'octubre". The page already serves the day-by-day answer. The description simply never says so.
- **Implementation note:** only the `base`/`prefix` strings in `DESCRIPTION` change (the live list stays as the slot). `DESCRIPTION_LIMIT` (155) already cuts it.
- **Hypothesis:** the top queries ask "is there a strike tomorrow?". A title in question form and a description that promises the day-by-day answer lift CTR at the same position. Strike demand moves with events, so judge CTR by position band on the "mañana/demà" queries, not on total clicks. Success = CTR ≥ 2 % at position 7-9.

## 6. Barcelona weather by month

| | en `/en/guides/barcelona-weather-by-month/` | es `/es/guias/tiempo-barcelona-mes-a-mes/` | ca `/ca/guies/temps-barcelona-mes-a-mes/` |
|---|---|---|---|
| Unlock | 27/12 | 26/12 (**change on 27/12 with en**) | 26/12 (**change on 27/12 with en**) |
| Live title | Barcelona weather by month: January 13.6 °C, August 28.5 °C | Temperatura Barcelona por meses: máximas de 13,6 a 28,5 °C | Temperatura Barcelona per mesos: màximes de 13,6 a 28,5 °C |
| Live description | Month by month: highs, lows, rain days and sunshine in °C and °F, from AEMET averages. January highs of 13.6 °C (56 °F), August 28.5 °C (83 °F). | Enero, el mes más frío: 13,6 °C de máxima y 4,7 °C de mínima. Agosto, 28,5 °C; octubre, el más lluvioso (91 mm). Diciembre: 14,3 y 5,7 °C. AEMET. | El gener, el mes més fred: 13,6 °C de màxima i 4,7 °C de mínima. L'agost, 28,5 °C; l'octubre, el més plujós (91 mm). Desembre: 14,3 i 5,7 °C. AEMET. |
| GSC 28 d | 30 / 9,745 / 0.3 % / 9.4 — "barcelona weather august" 0/642 at 8.4; "barcelona weather january" 0/534 at 10.5; "barcelona weather by month" 0/420 at 10.3 | 12 / 2,452 / 0.5 % / 6.7 — "temperatura barcelona" 0/68 at 3.3; "cual es el mes mas frio en barcelona" 0/27 at 5.0 | 9 / 651 / 1.4 % / 5.4 |
| **Proposed title** | Barcelona weather in January and every month (AEMET data) (57) | Clima de Barcelona por meses: enero, el más frío (13,6 °C) (58) | El temps a Barcelona per mesos: gener, el més fred (13,6 °C) (60) |
| **Proposed description** | January: 13.6 °C (56 °F) by day, 4.7 °C (40 °F) at night, 3.7 rainy days and 151 hours of sun. Every month in °C and °F, with records. AEMET averages. (150) | keep the live one (it already gives January, August, October and December) | keep the live one |
| Reads | 10/1 and 24/1 | 10/1 and 24/1 | 10/1 and 24/1 |

- **SERP ("barcelona weather january average temperature", 3 Dec):**
  - weatherapi.com, easyjet.com, tui.co.uk, extremeweatherwatch and barcelona.com. Travel brands give round figures (9 °C average, highs of 13-16 °C).
  - The engine summary answers "about 9 °C". For "temperatura barcelona" Google shows its own weather widget, which explains position 3.3 with 0 % CTR.
- **Source on the page today:** en "January: 13.6 °C (56 °F) by day and 4.7 °C (40 °F) at night on average, with 3.7 rainy days … sunshine: 151 hours"; es/ca table rows 3,7 and 151.
- **Hypothesis:** in winter the queries name a month (January first). A title naming January and the official source (AEMET, against travel-brand round numbers), with a description holding the four figures travellers want (day, night, rain days, sun), improves CTR at the same position. Position 9-10 is the real limit, so the expected gain is small. Success = en CTR ≥ 1 % on "barcelona weather january" by 24/1.

## 7. Andalusia school calendar (national queries for Christmas holidays)

| | es `/es/guias/calendario-escolar-andalucia/` | ca `/ca/guies/calendari-escolar-andalusia/` | en `/en/guides/andalusia-school-calendar/` |
|---|---|---|---|
| Unlock | 23/12 (**change on 25/12 with en**) | 21/12 (git: title) (**25/12**) | 25/12 (git: lead) |
| Live title | Vacaciones de Navidad 2026 en Andalucía: fechas de cada provincia (65: over 60) | Vacances de Nadal 2026 a Andalusia: dates de cada província | Christmas 2026 school holidays in Andalusia: dates by province |
| Live description | Calendario escolar 2026-2027 en Andalucía. Navidad: del 23 de diciembre (24 en Sevilla) al 6, 7 u 8 de enero, según la provincia. Decreto 301/2009 (BOJA). | (same in ca) | School calendar 2026-2027 in Andalusia. Christmas: 23 December (24 in Seville) to 6, 7 or 8 January, depending on the province. Easter: 22 to 28 March. |
| GSC 28 d | 14 / 9,591 / 0.1 % / 8.7 — "cuando dan las vacaciones de navidad 2026" 0/553 at 7.9; "cuando son las vacaciones de navidad 2026" 1/415 at 8.4 | 0 / 10 | 1 / 22 |
| **Proposed title** | Vuelta al cole en Andalucía en enero de 2027, por provincia (59) | Tornada a l'escola a Andalusia, gener 2027, per província (57) | Back to school in Andalusia in January 2027, by province (56) |
| **Proposed description** | Vuelta a clase: jueves 7 de enero en Almería, Granada y Málaga; viernes 8 en Córdoba y Huelva; lunes 11 en Cádiz y Sevilla (Jaén, por confirmar). (145) | translate the es one | translate the es one |
| Reads | 8/1 and 22/1 | 8/1 and 22/1 | 8/1 and 22/1 |

- **SERP ("cuando dan las vacaciones de navidad 2026 Andalucía colegios", 3 Dec):** eldiario.es/andaluciainforma (three articles), okdiario, cronista and ayuda-social. The engine summary answers "23 o 24 de diciembre … 6, 7 u 8 de enero". None of them is a primary source.
- **Source on the page today:** "Vuelta a clase: el jueves 7 de enero en Almería, Granada y Málaga; el viernes 8 de enero en Córdoba y Huelva; el lunes 11 de enero en Cádiz y Sevilla. Jaén: por confirmar."
- **Before the change:** re-read Jaén's provincial calendar. If it is published, add it to the body (a factual update) and replace "(Jaén, por confirmar)" with its date.
- **Note:** most impressions come from queries **without** "Andalucía" (national users who want their own region). Lot 34 action 4 (a Christmas-holidays-by-community block on the school hub) is the real fix for those queries, so the title stays regional.
- **Hypothesis:** once the holidays start, "cuándo se vuelve al cole" by province is the question. Google's box gives a range, while we give each province's day. Success = CTR ≥ 1 % on "vuelta al cole andalucía" queries by 22/1.

## 8. La Marató de TV3: no title change in this window

| | ca `/ca/guies/la-marato-tv3-3cat/` | es `/es/guias/la-marato-tv3-3cat/` | en `/en/guides/la-marato-tv3-telethon/` |
|---|---|---|---|
| Unlock | 30/12 | 30/12 | 30/12 |
| Live title | La Marató TV3 2026: diumenge 13 de desembre, horari i donar | La Marató TV3 2026: domingo 13 de diciembre, horario y donar | La Marató TV3 2026: Sunday 13 December, times and donating |
| GSC 28 d | 36 / 4,859 / 0.7 % / 6.7 — "marató tv3 2026 data" 0/532 at 7.7; "quan es la marato de tv3 2026" 0/104 at 6.3 | 11 / 546 / 2.0 % / 5.9 | 0 / 67 |
| **Proposal** | **No change on 30/12.** On 14/12, make a factual body update (always allowed): the night's provisional score from 3Cat, with quote and read date. Next title, as a separate hypothesis, when 3Cat publishes the 2026 final score (last year 20 May) or the 2027 date: "La Marató 2026: quant s'ha recaptat i com donar encara" (54) only once that figure is in the body. | same | same |

- **SERP ("marató tv3 2026 data", 3 Dec):** en.ara.cat (2025 final score), femturisme agenda and 3cat.cat. The summary answers "13 de desembre". That explains 0 % CTR at 7.7.
- **Why no change:** demand peaks on 12-14 Dec, before the unlock. On 30/12 there is almost no search left, and the body states that the 2026 donation period has no published end date. A title promising a figure the page does not hold would break rule 2.

## 9. Christmas markets: no title change in this window

| | ca `/ca/tradicions/mercats-de-nadal-catalunya/` | es `/es/tradiciones/mercados-navidad-cataluna/` | en `/en/traditions/christmas-markets-catalonia/` |
|---|---|---|---|
| Unlock | 25/12 | 25/12 | 25/12 |
| Live title | Fires i mercats de Nadal Catalunya 2026: dates, Santa Llúcia | Mercados navideños Cataluña 2026: fechas y Santa Llúcia | Barcelona Christmas markets 2026: Santa Llúcia from 27 Nov |
| GSC 28 d | 79 / 5,085 / 1.6 % / 6.6 — "fires de nadal catalunya 2026" 6/1,083 at 8.2 (cannibalised with `/ca/fires-de-nadal/`) | 70 / 3,690 / 1.9 % / 7.8 | 1 / 246 / 0.4 % / 10.7 |
| **Proposal** | **No change on 25/12.** Santa Llúcia ends 23/12. After Christmas the body has only two markets still open: Girona (until 5/1, closed 25-26/12 and 1/1) and the Granollers crafts fair (until 5/1). Their own town pages in `/ca/fires-de-nadal/` own those queries. A "until Epiphany" title would last 11 days and then lock the URL until late January. First solve lot 34 action 2 (which URL owns "fires de nadal catalunya"). Write the 2027 title in October-November 2027, when Santa Llúcia 2027 has an official date. | same | same |

- **SERP ("fires de nadal catalunya 2026", 3 Dec):** femturisme.cat (fairs from the Puríssima bridge), escapadaambnens.com (list "les 20 millors fires 2026") and 3cat.cat (2025 map).

---

## Proposed rule: one title change per URL per 28 days, with a written hypothesis

To add to `~/ops/worker-rules.md` ("Measurement windows") and to the head of `docs/SEO_EXPERIMENTS.md`:

1. **At most one snippet change per URL per 28 days.** Title, meta description, H1 and lead count as **one** change and ship together on the same day. A second change inside the window is allowed only for a factual correction, logged as such.
2. **No change without a written hypothesis.** The log entry must state, before the deploy:
   - the query family;
   - what the SERP already answers (Google's own box, or the top 3), and what our snippet promises instead;
   - the baseline: GSC 28 days for clicks, impressions, CTR and position, plus the top 3 queries;
   - the success threshold (a CTR at a named position band, or a position);
   - the read dates (+14 and +28).
3. **The promise must already be in the body.** Every figure in the title or description is on the live page the day it ships. Change the body first if needed (always allowed), then the snippet.
4. **No date-only titles for date queries.** When Google answers the date itself, the title adds what the date does not: which day to book, the per-town or per-province answer, the calculator result, today's status.
5. **Seasonal peak over before the unlock → evergreen or no change.** Do not spend a 28-day window on a season that has ended. Either move to next year's fact (only if the body has it), or leave the title alone until the next season.
6. **Portfolio URLs (`config/top3-portfolio.json`) are frozen** until their day-28 read.
7. **Siblings change together.** The ca, es and en versions of one page switch on the same day, so one read covers them.
8. **Check `seo_window.py` false positives by reading the entry.** A "layout only / no title, meta, H1 or lead change" entry that the tool counts as a snippet change does not lock the URL. Write down why, in the new entry.

## Calendar at a glance

| Change day | URLs | Reads |
|---|---|---|
| 23/12 | lottery ca, en (after the Gordo draw) | 6/1, 20/1 |
| 25/12 | lottery es; Andalusia school es, ca, en (re-read Jaén first) | 8/1, 22/1 |
| 26/12 | strike hub ca, es, en | 9/1, 23/1 |
| 27/12 | Barcelona weather en, es, ca | 10/1, 24/1 |
| 29/12 | December bridge Catalonia ca, es, en; December bridge Spain es, ca, en; school calendar Catalonia ca, es, en | 12/1, 26/1 |
| none | La Marató (body update on 14/12), Christmas markets, the five portfolio URLs (until the 2/1 read) | — |
