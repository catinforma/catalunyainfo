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

> **4 Dec 2026 — ca and es APPLIED EARLY by owner exception (worker 44D, docs/SEO_EXPERIMENTS.md "Owner exception: Catalan school calendar…").** Live now: ca «Calendari escolar 2026-27: Nadal 22/12-7/1, tornada el 8/1», es «Calendario escolar Cataluña: Navidad 22/12-7/1, vuelta 8/1», descriptions with the Friday 8 January return. **Do not apply the ca/es rows below on 29/12**; no ca/es change before 1/1/2027 (reads 11/12 revert check, 18/12, 1/1). The **en** column is unchanged and still opens 29/12 as planned.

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

---

# Part 2 — windows that open 5-20 Dec 2026 (lot 44C)

Written 4 Dec 2026 by worker 44C (skills: `auditing-catalunyainfo-seo` CTR-by-position method, `seo-aeo-best-practices`, `content-strategy` information-gain gate). Same four rules as part 1 (promise what Google's box does not give; every figure already on the live page, read 4 Dec with curl; title ≤ 60, description ≤ 155, counted; no 2027 angle unless the body has the 2027 fact). **Nothing here is live.**

## How the list was built

- **Universe:** every URL with ≥ 80 impressions in GSC 7 Nov-4 Dec (`snapshot.py pages 28 3000`, 1,554 URLs) run through `seo_window.py --log docs/SEO_EXPERIMENTS.md`; kept the BLOCAT rows that open 5-20 Dec; `--git` re-run on the shortlist (4 Dec).
- **Demand:** 28-day page totals plus the last full week (27 Nov-3 Dec) by page and by query (own script over `snapshot.q`, page filter = exact URL). Impressions of past events (11N/19N/20N/23N strikes, 29N election guides) were dropped: their 28-day numbers are the event, the week after is near zero.
- **Expected extra clicks/day** = last-week impressions/day × (site curve CTR at the page's rounded position − page CTR), curve from `snapshot.py pages` (pos 5: 5.4 %, 6: 4.1 %, 7: 2.6 %, 8: 1.5 %, 9: 0.6 %, 10: 0.7 %, 11: 0.8 %). It is a **ceiling, not a forecast**. Seasonal peaks (Christmas week, January) are noted but not added.
- **Excluded by rule:** `config/top3-portfolio.json` (incl. `/es/guias/horarios-metro-barcelona/`, `/ca|es/…/setmana-santa-2027…`, `/es/guias/tiendas-abiertas-festivos-cataluna/`), `TOP3_FROZEN_PATHS` (37C), and pages whose title/description already switch by date or data: `/ca/preu-llum/` and `/es/precio-luz/` (today's date in the title), lottery checkers `/es/comprobar-loteria-navidad/`, `/ca|es/comprovar-la-grossa-cap-d-any/` and `/es/donde-ha-tocado-el-gordo/` (description/title switch on the draw, `lottery-check/copy.ts`, `grossa-check/copy.ts`, `gordo/copy.ts`), Barcelona fair (`LIVE_SNIPPETS` 2-23 Dec).
- **SERP:** WebSearch, 4 Dec, US-based, not geo-located, text only (no AI Overview visible). Our own domain blocked from results.

## Calendar (sorted by open date; priority = expected extra clicks/day)

| Change day | URL(s) | Proposed title (chars) | Extra clicks/day (ceiling) | Reads (+14 / +28) |
|---|---|---|---:|---|
| 11/12 | `/es/calculadoras/dias-habiles/` | Días hábiles: diciembre 2026 tiene 21 y enero de 2027, 19 (57) | 4.4 | 25/12, 8/1 |
| 11/12 | `/es/guias/tiendas-abiertas-diciembre-espana/` + `/ca/guies/botigues-obertes-desembre-espanya/` | Tiendas abiertas domingo 20 y 27 de diciembre, por comunidad (60) / Botigues obertes diumenge 20 i 27 de desembre, per comunitat (60) | 3.7 | 25/12, 8/1 |
| 11/12 | `/es/guias/tarjeta-sanitaria-tsi-cataluna/` + `/ca/guies/targeta-sanitaria-tsi-catalunya/` | Solicitar la TSI en Cataluña: online, gratis, CIP por email (59) / Demanar la TSI a Catalunya: en línia, gratis, CIP per correu (60) | 1.4 | 25/12, 8/1 |
| 11/12 | `/en/guides/barcelona-metro-hours/` | Barcelona metro hours: Christmas Eve 23:00, NYE all night (57) | 0.7 (NYE spike) | 25/12, 8/1 |
| 16/12 | `/es/calculadoras/multas-trafico/` | Multas de tráfico: 20 días para pagar con el 50 % menos (55) | 2.3 | 30/12, 13/1 |
| 16/12 | `/en/calculators/spain-minimum-wage-2027/` | Spain minimum wage 2027: €1,286 a month, €18,004 a year (55) | 0.5 (January peak) | 30/12, 13/1 |
| 17/12 → BOE day | `/es/calculadoras/pension-no-contributiva/` (+ en) | Pensión no contributiva 2027: [BOE amount] € al mes y en Cataluña (≤ 60) | 3.2 (January peak) | +14, +28 from the change |
| 17/12 | `/es/calculadoras/impuesto-donaciones-comunidad-valenciana/` | Impuesto donaciones C. Valenciana 2026: 99 % y calculadora (58) | 2.1 | 31/12, 14/1 |
| 17/12 | `/es/calculadoras/impuesto-donaciones-andalucia/` | Impuesto donaciones Andalucía 2026: 126,20 € por 100.000 € (58) | 0.9 | 31/12, 14/1 |
| 17/12 | `/es/calculadoras/edad-jubilacion/` | ¿A qué edad me jubilo en 2027? 67, o 65 con 38 años y medio (59) | 0.3 (January peak) | 31/12, 14/1 |
| 17/12 | `/es/calculadoras/iprem/` | IPREM 2027: 600 € al mes mientras no haya Presupuestos (54) | 0.3 (January peak) | 31/12, 14/1 |
| 18/12 | `/ca/fires-de-nadal/vic/` + `/es/mercados-navidad/vic/` | Fira de Nadal de Vic 2026: fins al 4 de gener, de 10 a 21 h (59) / Feria de Navidad de Vic 2026: hasta el 4 de enero, 10 a 21 h (60) | 2.0 (to 24/12) | 1/1, 15/1 |
| 18/12 | `/es/mercados-navidad/girona/` (ca stays as control) | Mercat de Nadal Girona 2026: hasta el 5 de enero, horarios (58) | 1.6 | 1/1, 15/1 |
| | **Total (13 changes, 18 URLs)** | | **≈ 23** | |

GSC lags 2-3 days: run each read 3 days after the date shown.

## Rows

### 11/12 · Working-days calculator (es)
- **Unlock:** es and en 11/12 (13 Nov new-tool entry). ca shows 30/12 from the 2 Dec 31B municipal-tax entry: probably the same kind of false positive as part 1 (a `/ca/calculadores/` mention); the head should read that entry before moving ca with es.
- **Live:** "Calculadora de días hábiles 2026 y 2027 con festivos" / "Calcula el último día de un plazo administrativo (Ley 39/2015) o judicial y los días hábiles entre dos fechas, con los festivos nacionales, autonómicos y locales." (162: over 155).
- **GSC:** 28 d 17 / 2,798 / 0.6 % / 7.5; week 8 / 1,489 / 7.1. Queries: "dias habiles diciembre 2026" 0/23 at 8.1, "dias habiles noviembre 2026" 0/13 at 8.2, "dias habiles 2027" 0/11 at 7.3.
- **Top 3 ("días hábiles diciembre 2026", 4 Dec):** indicadores.ar ("Días hábiles Diciembre 2026: 20"), colombiacalendario.org, calendarioargentino.com: all Latin American counts, none for Spain or its regions. → Our edge: the Spanish count per region, which the title now states.
- **Proposed title:** Días hábiles: diciembre 2026 tiene 21 y enero de 2027, 19 (57)
- **Proposed description:** Diciembre de 2026 tiene 21 días hábiles en Cataluña y España (20 en Madrid); enero de 2027, 19. Calcula el último día de tu plazo con festivos locales. (151)
- **Source on the page (4 Dec):** table "Diciembre de 2026 21 en toda España · 21 en Cataluña · 20 en la Comunidad de Madrid | Enero de 2027 19 en toda España · 19 en Cataluña · 19 en la Comunidad de Madrid".
- **Hypothesis:** month queries ("días hábiles diciembre 2026") want a number; a Latin-American number ranks above us. Stating Spain's count in the title lifts CTR from 0.5 % to ≥ 2 % at position 7. Next change from 8/1 (the month moves to January/February) only if the read confirms.

### 11/12 · Shops open in December, Spain (es + ca)
- **Unlock:** es 11/12 (13 Nov entry, type "?": conservative); ca 8/12 (git title 10 Nov). Change both on 11/12.
- **Live:** es "Tiendas abiertas 6, 7 y 8 de diciembre 2026, por comunidad" / "Qué comunidades permiten abrir las tiendas el domingo 6, el lunes 7 y el martes 8 de diciembre de 2026, y qué pasa en Navidad. Con el calendario oficial." ca "Botigues obertes 6, 7 i 8 de desembre 2026, per comunitat". Source: `src/lib/content/batch02/shops-spain-december.ts` (`seoTitle`).
- **GSC:** es 28 d 50 / 2,882 / 1.7 % / 6.8; week 41 / 2,567 / 7.0 ("abren las tiendas el 6/7/8 de diciembre" 5-9 impressions each at 4-9). ca week 4 / 197 / 8.7.
- **Top 3 ("tiendas abiertas domingo 20 diciembre 2026 por comunidad", 4 Dec):** eldebate.com (Comunidad Valenciana only), canarias7.es (Canarias only, puente), radarsuper.com (Mercadona hours). ca ("botigues obertes diumenge 20 i 27 de desembre 2026"): metropoliabierta.cat (Barcelona), elperiodic.com (C. Valenciana), barcelonaurbana.com (Barcelona Sundays). → Nobody gives every community in one table; we do (Ministry calendar).
- **Proposed title:** es "Tiendas abiertas domingo 20 y 27 de diciembre, por comunidad" (60); ca "Botigues obertes diumenge 20 i 27 de desembre, per comunitat" (60).
- **Proposed description:** es "El domingo 20 y el 27 de diciembre las tiendas pueden abrir en la mayoría de comunidades; el 25, cerrado salvo en Madrid y zonas turísticas. Tabla oficial." (155); ca "El diumenge 20 i el 27 de desembre les botigues poden obrir a la majoria de comunitats; el 25, tancat llevat de Madrid i zones turístiques. Taula oficial." (154)
- **Must ship together:** the H1 and lead move from "el 6, 7 y 8" to the Christmas Sundays (the table already lists 20 and 27 per community; the 6-8 columns stay below as past).
- **Source on the page:** table rows (e.g. "Andalucía … domingo 13, domingo 20, domingo 27"; "Navarra … jueves 3, domingo 20"; "Cantabria … domingo 27"); "El viernes 25 no está en ningún calendario autonómico de apertura … salvo en Madrid y en zonas turísticas con régimen propio".
- **Hypothesis:** after 8 Dec the 6-8 title is stale while Christmas shopping queries rise. CTR 1.6 % → ≥ 2.6 % at position 7 for "abren tiendas domingo / 20 / 27 diciembre". The title is stale after 27/12; the next change is allowed from 8/1 (then rebajas belong to `/es/guias/rebajas-invierno-cataluna/`, so leave a tense-free "Navidad" form).

### 11/12 · TSI health card (es + ca)
- **Unlock:** 11/12 both (13 Nov new-page entry).
- **Live:** es "Tarjeta sanitaria (TSI) en Cataluña: cómo pedirla" / description 161 (over 155). ca "Targeta sanitària (TSI) a Catalunya: com demanar-la" / 165 (cut with "…").
- **GSC:** es 28 d 8 / 1,564 / 0.5 % / 8.2; week 2 / 614 / 8.2 — "solicitar tsi" 0/24 at 9.2, "codigo tsi tarjeta sanitaria donde esta" 0/19 at 8.4, "solicitud tsi" 0/10 at 9.4. ca week 2 / 174 / 7.0.
- **Top 3 (es "solicitar tarjeta sanitaria TSI Cataluña código CIP", 4 Dec):** tramits.gencat.cat (official procedure), empresalab.es (where the CIP is on the card), cacof.es PDF (card models). ca ("què cal per demanar la targeta sanitària TSI Catalunya"): catsalut.gencat.cat (official), exteriors.gencat.cat (residents abroad), barcelona.cat International Welcome. → Official pages split the cases across several URLs; we answer every case on one page. We do **not** say where the CIP is printed on the card, so the title does not promise it.
- **Proposed title:** es "Solicitar la TSI en Cataluña: online, gratis, CIP por email" (59); ca "Demanar la TSI a Catalunya: en línia, gratis, CIP per correu" (60).
- **Proposed description:** es "Basta con estar empadronado. Se pide gratis al CatSalut, por internet o en el CAP, y el CIP llega por email en un resguardo provisional. Qué llevar." (148); ca "N'hi ha prou d'estar empadronat. Es demana gratis al CatSalut per internet o al CAP, i el CIP arriba per correu en un resguard provisional. Què cal portar." (155)
- **Source on the page:** "recibes por correo electrónico un resguardo provisional con tu código de identificación personal (CIP)"; "Precio Gratis"; "Requisito básico Estar empadronado"; ca "Preu Gratuït".
- **Hypothesis:** the queries use the verb ("solicitar", "demanar"); a title with the verb and the three facts people check (online, free, CIP at once) lifts es CTR 0.3 % → ≥ 1.5 % at position 8-9.

### 11/12 · Barcelona metro hours (en)
- **Unlock:** seo_window says 11/12 (13 Nov "no change" note, type "?"). git: the en title has not changed since 6 Nov (`git log -S`), so it may already be free; 11/12 is the safe date. The es sibling is portfolio-frozen; ca changed 1 Dec (25B). en only.
- **Live:** "Barcelona metro hours today: last train and night buses" / "Is the Barcelona metro 24 hours? Not every night: last metro midnight Sun-Thu, 2:00 Fridays; Saturdays it runs all night, as on 23 June, 23 Sept, 31 Dec." (`src/lib/content/batch02/hours.ts`).
- **GSC:** 28 d 7 / 5,043 / 0.1 % / 7.9; week 0 / 861 / 8.7 — "barcelona metro hours" 0/107 at 8.2, "what time does the metro close in barcelona" 0/44 at 10.0, "is barcelona metro 24 hours" 0/27 at 6.2.
- **Top 3 ("Barcelona metro hours New Year's Eve Christmas 2026", 4 Dec):** tmb.cat (official standing hours), irbarcelona.org (says operators had not published 2026-27 yet), barcelonawheels.com. → We carry TMB's 2026-27 Christmas note (lot 43A, 4 Dec) as a day table.
- **Proposed title:** Barcelona metro hours: Christmas Eve 23:00, NYE all night (57)
- **Proposed description:** Christmas Eve (Thu 24 Dec): last metro at 23:00. New Year's Eve: all night, until 2:00 on 2 January. Every night of Christmas and Reis, from TMB. (145)
- **Source on the page:** "Christmas Eve: Thursday 24 December until 23:00 (2026-27)"; "New Year's Eve: Thursday 31 December all night, until 2:00 on 2 January (2026-27)".
- **Hypothesis:** in late December "barcelona metro hours" means "tonight, at Christmas". A title with the two nights people ask about lifts CTR from 0 % to ≥ 1 % at position 8-9. **Back to the evergreen title from 8/1** (28 days later), with its own entry.

### 16/12 · Traffic fines (es)
- **Unlock:** 16/12 (18 Nov new page).
- **Live:** "Multas de tráfico: plazos, descuento del 50 % y recursos" / "Calcula hasta qué día pagas una multa de la DGT con el 50 % (20 días naturales), alegas o recurres, qué multas no tienen descuento y qué pasa si no pagas." (154)
- **GSC:** 28 d 6 / 874 / 0.7 % / 6.1; week 4 / 489 / 5.9 — "como pagar una multa de trafico" 0/4 at 2.8, "precio multas trafico" 0/3 at 7.7.
- **Top 3 ("cómo pagar una multa de tráfico descuento 50% plazo", 4 Dec):** dgt.es (official; its page says 10 days, the Law 20), herramientasfiscales.com (pay or appeal), inforadar.es (payment channels). → We count the exact last day (holiday rollover) with the article quoted.
- **Proposed title:** Multas de tráfico: 20 días para pagar con el 50 % menos (55)
- **Proposed description:** Tienes 20 días naturales desde el día siguiente a la notificación para pagar con el 50 % (200 € → 100 €). Calcula tu último día y si te conviene alegar. (152)
- **Source on the page:** "Tienes 20 días naturales, contados desde el día siguiente a la notificación, para pagar una multa de tráfico con el 50 % de descuento (200 € → 100 €)".
- **Hypothesis:** at position 6 the page sits at 0.8 % against a 4.1 % curve; the number people want (20 days) in the title lifts CTR to ≥ 3 %.

### 16/12 · Spain minimum wage 2027 (en)
- **Unlock:** 16/12. es sibling `/es/calculadoras/salario-minimo-2027/` locked to 25/12: leave it.
- **Live:** "Spain minimum wage 2027: €1,286 a month (BOE)" (45); description already has €18,004.
- **GSC:** 28 d 1 / 448 / 0.2 % / 8.4; week 0 / 219 / 8.1 — "spain minimum wage 2027" 0/23 at 13.5, "smi spain" 0/18 at 9.2, "spain basic salary 2027" 0/16 at 8.0.
- **Top 3 ("Spain minimum wage 2027 SMI per month", 4 Dec):** employsome.com ("EUR 1,286 a Month in 14 Payments From 1 January"), elconstitucional.es (14 and 12 payments), ayudatramites.es. → Same figure everywhere; ours adds the yearly figure and the 12-payment answer.
- **Proposed title:** Spain minimum wage 2027: €1,286 a month, €18,004 a year (55); description unchanged.
- **Hypothesis:** small; the yearly figure answers "basic salary" queries (salary is quoted per year in English). CTR 0 → ≥ 1 % at position 8 in January. Low priority: skip if the head has no slot.

### 17/12 (on the BOE day) · Non-contributory pension (es + en)
- **Unlock:** es and en 17/12; ca 30/12 from the 2 Dec 31B entry (check, as for working days).
- **Live:** "Pensión no contributiva 2026: requisitos y cuánto se cobra" / "628,80 € al mes en 14 pagas (mínimo 157,20 €) desde los 65 o con un 65 % de discapacidad. Límites de ingresos del hogar y calculadora." (134)
- **GSC:** 28 d 17 / 2,952 / 0.6 % / 7.4; week 10 / 2,148 / 7.7 — "pnc catalunya" 0/27 at 7.5, "cuanto es la paga no contributiva 2026" 0/21 at 10.3, "complemento pensión no contributiva cataluña 2026" 0/20 at 8.9, "cuanto se cobra pensión no contributiva 2026" 0/17 at 9.4.
- **Top 3 ("pensión no contributiva 2026 cuánto es Cataluña complemento", 4 Dec):** tramits.gencat.cat (Catalan complement, max 119,67 €/month), elnacional.cat ("Hasta 853 euros al mes"), catalunyapress.es (4 Jul 2026: "El Govern sube 74 euros el complemento … y lo blinda"). → They lead with the Catalan total; we lead with the state amount.
- **⚠ Fact to check before any change (verify-official-source):** our page says "hasta 119,67 € al mes de prestación complementaria de la Generalitat". Two press pieces say a 2026 law raised it by 74 €/month from 1 Jan 2026 (total 853 €). Re-read the DOGC and tramits.gencat.cat now; if the press is right, this is a **factual correction** (allowed at any time, logged).
- **Proposal (conditional):** wait for the BOE PNC 2027 amount (37B guard 23/12). On that day (≥ 17/12), one change: title "Pensión no contributiva 2027: [amount] € al mes y en Cataluña" (≤ 60), description "[amount] € al mes en 14 pagas desde el 1 de enero (BOE). En Cataluña, además, [checked complement]. Requisitos, límites y calculadora." H1 and lead move to 2027 the same day. If the BOE has no 2027 amount by 31/12, do not change (the body says "Aún no está en el BOE"); write a 2026 version only after the complement is checked.
- **Hypothesis:** January searches are "pnc 2027 cuánto" and "pnc catalunya". The new amount plus the Catalan word lifts CTR 0.5 % → ≥ 1.5 % at position 7-8.

### 17/12 · Gift tax, Comunidad Valenciana (es)
- **Unlock:** 17/12.
- **Live:** "Impuesto de donaciones Comunidad Valenciana 2026" (48) / "Un hijo que recibe 300.000 € reduce 100.000 € y, con la bonificación del 99 %, paga 318,53 €. Calcula paso a paso el impuesto de donaciones valenciano." (151)
- **GSC:** 28 d 6 / 1,208 / 0.5 % / 6.7; week 3 / 692 / 6.7 — "impuesto donaciones comunidad valenciana" 0/8 at 9.0, "… 2026" 0/5 at 8.2.
- **Top 3 ("impuesto donaciones Comunidad Valenciana 2026 calculadora", 4 Dec):** guiafiscal.es ("Impuesto de Donaciones C. Valenciana 2026: calculadora"), calculadora360.com (simulator), acelerafiscal.es (simulator). → Three calculators with the word "calculadora"; ours has none in the title. We add the 99 % and the worked example with the law quoted.
- **Proposed title:** Impuesto donaciones C. Valenciana 2026: 99 % y calculadora (58); description unchanged.
- **Source on the page:** "se bonifican el 99 % del resto: un hijo que recibe 300.000 € en documento público paga 318,53 €".
- **Hypothesis:** the missing word "calculadora" against three rivals that carry it explains 0.4 % at position 6.7; CTR → ≥ 2 %. Year-end donations keep demand up in December.

### 17/12 · Gift tax, Andalucía (es)
- **Unlock:** 17/12.
- **Live:** "Impuesto de donaciones en Andalucía 2026: calculadora" / description with 126,20 €.
- **GSC:** 28 d 3 / 749 / 0.4 % / 8.1; week 2 / 536 / 8.2 (named queries at 23-38; the page-level 8.2 comes from number queries).
- **Top 3 ("impuesto donaciones Andalucía 2026 cuánto se paga", 4 Dec):** garonabogados.es, martagallegosabogados.com, taxdown.es; elmira.es titles "Donar 100.000 euros a un hijo en Andalucía cuesta 126 en impuestos". → The figure sells; ours is the exact one from the ATA guide.
- **Proposed title:** Impuesto donaciones Andalucía 2026: 126,20 € por 100.000 € (58); description unchanged.
- **Source on the page:** "un hijo que recibe 100.000 € paga 126,20 €, la cifra de la guía de la Agencia Tributaria de Andalucía".
- **Hypothesis:** CTR 0.4 % → ≥ 1.5 % at position 8. Small.

### 17/12 · Retirement age (es)
- **Unlock:** 17/12.
- **Live:** "Edad de jubilación: ¿a qué edad me puedo jubilar? 2027" / "En 2027, 67 años, o 65 si has cotizado 38 años y 6 meses. …" (139)
- **GSC:** 28 d 4 / 1,166 / 0.3 % / 11.1; week 3 / 601 / 10.8.
- **Top 3 ("edad de jubilación 2027 a qué edad me puedo jubilar", 4 Dec):** berenguerassessors.com (calculator), caixabank.com (by years contributed), jubilacionclara.es. guiafiscal.es (5th) titles "67 años, o 65 con 38 años y 6 meses": our wording below avoids copying it.
- **Proposed title:** ¿A qué edad me jubilo en 2027? 67, o 65 con 38 años y medio (59); description unchanged.
- **Hypothesis:** position 11 caps the gain; the answer in the title is what wins at page-2 edge. January peak (new rules from 1 Jan). Success = position ≤ 9 and CTR ≥ 1 % by 14/1.

### 17/12 · IPREM (es)
- **Unlock:** 17/12.
- **Live:** "IPREM 2026: 600 € al mes, 7.200 o 8.400 € al año" / 163 (over 155).
- **GSC:** 28 d 1 / 779 / 0.1 % / 8.7; week 1 / 506 / 9.3 — "iprem 2026 catalunya" 0/14 at 10.2.
- **Top 3 ("IPREM 2027 cuantía", 4 Dec):** guiafiscal.es ("IPREM 2027: ¿va a subir? 600 € al mes salvo norma nueva"), cifralaboral.com, somostuweblocal.es. → All say 600 €; ours quotes the legal chain (no 2027 budget, Cortes dissolved, Ley 47/2003 art. 38.1).
- **Proposed title:** IPREM 2027: 600 € al mes mientras no haya Presupuestos (54)
- **Proposed description:** El IPREM de 2027 lo fija la Ley de Presupuestos, que no existe: desde el 1 de enero sigue en 20 € al día, 600 € al mes y 8.400 € en 14 pagas. Calculadora. (154)
- **Source on the page:** "mientras el BOE no publique una nueva ley de presupuestos, el IPREM sigue siendo el de la Ley 31/2022: 600 € al mes, 7.200 € al año y 8.400 € en 14 pagas".
- **Guard:** if a 2027 IPREM appears in the BOE (budget or RDL) before the change, the title takes that figure instead. Hypothesis: January "iprem 2027" demand; CTR → ≥ 1 % at position 9.

### 18/12 · Vic Christmas fair (ca + es)
- **Unlock:** 18/12 both (20 Nov fairs entry).
- **Live:** ca "Fira d'Artesania de Nadal de Vic 2026: dates i lloc"; es "Feria de Navidad de Vic 2026: fechas y lugar · CatalunyaInfo". Title template in `src/lib/programmatic/christmas-fairs/copy.ts` (`TITLE_TAIL`); implement as a `LIVE_SNIPPETS` entry for town 08298 from 18/12 to 4/1 (the Barcelona pattern), so the title falls back by itself on 5/1. `LiveSnippet` carries an `en` title too and both towns have en pages (`EN_TOWNS`): run `seo_window.py` on the en paths and either add en strings in the same pattern or repeat today's en title unchanged.
- **GSC:** ca 28 d 10 / 1,302 / 0.8 % / 6.5, week 4 / 524 / 6.9 — "fira nadal vic 2026" 3/379 at 6.7. es 28 d 11 / 1,321 / 0.8 % / 7.4, week 7 / 739 / 7.8 — "mercat nadal vic 2026" 2/64 at 5.8.
- **Top 3 ("fira de nadal vic 2026", 4 Dec):** vicfires.cat (organiser), barcelona-metropolitan.com, vic.cat agenda (official). → We give the day-by-day table and which days it is closed (it opens on 15 days only).
- **Proposed title:** ca "Fira de Nadal de Vic 2026: fins al 4 de gener, de 10 a 21 h" (59); es "Feria de Navidad de Vic 2026: hasta el 4 de enero, 10 a 21 h" (60).
- **Proposed description:** ca "Fira d'Artesania de Nadal a la plaça Major: oberta del 19 al 24 de desembre i del 2 al 4 de gener, de 10 a 21 h. Activitats dia a dia i com arribar-hi." (151); es "Feria de artesanía de Navidad en la plaça Major: abre del 19 al 24 de diciembre y del 2 al 4 de enero, de 10 a 21 h. Actividades día a día y cómo llegar." (153)
- **Source on the page:** "Horari De 10 a 21 h, només els dies 5, 6, 7, 8, 12, 13, 19, 20, 21, 22, 23 i 24 de desembre i 2, 3 i 4 de gener" (Ajuntament de Vic, read 4 Dec). Re-read vicfires.cat the day before.
- **Hypothesis:** after the opening weekend, "is it still on, when" is the question; CTR 0.8 % → ≥ 2.6 % at position 7.

### 18/12 · Girona Christmas market (es only; ca = control)
- **Unlock:** 18/12 (20 Nov entry).
- **Live:** es "Mercado de Navidad de Girona 2026: fechas y lugar" / "Mercado de Navidad de Girona: del 27 de noviembre de 2026 al 5 de enero de 2027. Fechas oficiales, cómo llegar y qué abre esos días." (132)
- **GSC:** es 28 d 31 / 1,246 / 2.5 % / 6.0; week 22 / 812 / 5.9 — the queries are in Catalan: "mercat de nadal girona 2026" 3/55 at 5.1, "mercat nadal girona 2026" 1/54 at 4.6. ca 28 d 51 / 1,954 / 2.6 % / 6.9 (at the curve; its top queries are "encesa llums girona 2026", a past event): **no ca change**, it is the control.
- **Top 3 ("mercat de nadal girona 2026 horari", 4 Dec):** girona.cat agenda (official; one card still shows the 2025-26 edition), girona.cat turisme, guiaderoses.net. → We have the 2026-27 hours with the 24/31 early close and the closed days.
- **Proposed title:** Mercat de Nadal Girona 2026: hasta el 5 de enero, horarios (58) — the Catalan name as searched.
- **Proposed description:** Plaça de la Independència, de 10.30 a 21 h hasta el 5 de enero; el 24 y el 31 cierra a las 19 h, y el 25, el 26 y el 1 está cerrado. Cómo llegar. (145)
- **Source on the page:** "Horario De 10.30 a 21 h; el 24 y el 31 de diciembre y el 5 de enero cierra a las 19 h; cerrado el 25 y el 26 de diciembre y el 1 de enero". Same `LIVE_SNIPPETS` mechanism (town 17079, 18/12-5/1).
- **Hypothesis:** es CTR 2.7 % → ≥ 4 % at position 6 while ca (unchanged) shows the seasonal baseline.

## Opening 5-20 Dec but no change (reason)

| URL(s) | Opens | Why not |
|---|---|---|
| `/ca/guies/encesa-llums-nadal-barcelona/`, `/es/guias/encendido-luces-navidad-barcelona/`, `/en/guides/barcelona-christmas-lights/` | 18/12 | Peak over: the switch-ons were 26 Nov-early Dec; week es 1 / 791 at 9.1, mostly other towns' switch-on queries. Write the 2027 title in November 2027. |
| `/ca/fires-de-nadal/girona/` | 18/12 | At the curve (2.8 % at 6.7); kept as control for the es row. |
| other `/ca/fires-de-nadal/<town>/`, `/es/mercados-navidad/<town>/` | 18/12 | < 300 impressions/week each and most fairs end before or at Christmas. |
| `/es/guias/tramos-irpf-cataluna/`, `/ca/guies/trams-irpf-catalunya/` | 19/12 | CTR above the curve (2.2 % at 7.8); the body has no 2027 scale, so no "2027" title. |
| `/es/guias/empadronarse-padron-barcelona-cataluna/`, `/es/embalses/`, `/ca/embassaments/` | 19/12, 11/12 | Position 9-14 on the main queries; title is not the limit. |
| `/ca/tradicions/calcotada-valls-temporada-calcots/` | 11/12 | Title already answers (31 Jan 2027) and CTR 1.9 % at 9.7 is above the curve; the es sibling is free. |
| `/es/precio-butano/` | 16/12 | Title is data-driven (price + month); position 13. |
| `/es/calculadoras/bono-social-electrico/`, `actualizar-alquiler`, `salario-medio`, `baja-laboral`, `paro`, `gastos-compraventa-vivienda`, `impuesto-donaciones-madrid` | 11-17/12 | Main queries at positions 15-70: content/links, not title. |
| `/en/calculators/christmas-extra-pay-spain/` | 15/12 | Peak (pay by 20 Dec) ends days after the window opens. |
| 11N/19N/20N/23N strike pages, 29N election guides (`membre-mesa-electoral`…) | 9-18/12 | Past events: only merge/redirect to the hub, never a new title. |
| `/es/festivos/2027/aprovechar-vacaciones/`, `/ca/festius/2027/aprofitar-vacances/` | 11/12 | Few impressions; "ponts 2027" belongs to the ponts pages. |

## Exception candidates for the owner: biggest opportunities still BLOCAT after 20 Dec

Ranked by clicks lost last week (27 Nov-3 Dec) against the 7-day curve. Portfolio URLs and past events left out. The lottery calculator (`/es/calculadoras/premios-loteria/`, 333 / 17,874 at 6.3, 31/12) already had an exception on 3 Dec and has its 23/25 Dec plan in part 1.

| # | URL(s) | Opens | Last week (clicks / impr. / pos.) | Why an exception | Proposal |
|---|---|---|---|---|---|
| 1 | **APPLIED 4/12 (owner exception, 44D): do not change on 25/12; next change not before 1/1/2027.** `/es/guias/cuando-empieza-el-invierno/` + `/ca/guies/quan-comenca-l-hivern/` + `/en/guides/when-does-winter-start-spain/` | 25/12 | es 12 / 8,244 / 8.6; ca 4 / 1,146 / 6.2; en 0 / 968 / 6.4 (~10 clicks/day lost) | The solstice is 21/12 (21:50, OAN): the whole peak is before the unlock. 39C already proposed this exception (before 15/12). | Title with the exact hour and what Google's box lacks ("21 de diciembre a las 21:50: el día más corto, y el tiempo AEMET"), written by the head from the live body. |
| 2 | **APPLIED 4/12 for ca + es (owner exception, 44D); en keeps §4 on 29/12.** `/ca/guies/calendari-escolar-catalunya/` (+ es) | 29/12 | ca 6 / 1,382 / 6.1 | Holidays start 22/12; "quan tornen" peaks 22/12-7/1. | Bring part 1 §4 forward to ~19/12. |
| 3 | `/es/guias/calendario-escolar-andalucia/` (+ ca, en) | 23/12 (part 1 plans 25/12) | 2 / 4,093 / 8.8 | Live title is 65 characters (over 60) and the national holiday queries peak 18-23/12. | Bring part 1 §7 forward to 18/12 (re-read Jaén first). |
| 4 | `/ca/guies/botigues-obertes-festius-catalunya/` | 27/12 | 42 / 2,403 / 6.0 | Christmas Sundays 20 and 27: "diumenges botigues obertes 2026" 0/51 at 8.5, "botigues obertes avui a barcelona 2026" 0/43 at 6.3. The es sibling is portfolio-frozen; ca is not. | Title on the 20 and 27 Dec Sundays and the closed 25-26, from 15/12. |
| 5 | `/es/calculadoras/letras-del-tesoro/` | 30/12 | 31 / 4,334 / 7.9 | Steady demand at 0.7 % against a 1.0 % curve; first auctions of 2027 in January. | Low urgency: change on 30/12 without exception unless the owner wants it earlier. |

## Calendar at a glance (part 2)

| Change day | URLs | Reads |
|---|---|---|
| 11/12 | working days es; shops December Spain es + ca; TSI es + ca; metro hours en | 25/12, 8/1 |
| 16/12 | traffic fines es; minimum wage 2027 en | 30/12, 13/1 |
| 17/12 | gift tax C. Valenciana es, Andalucía es; retirement age es; IPREM es | 31/12, 14/1 |
| 17/12 or later (BOE day) | non-contributory pension es (+ en) | +14, +28 |
| 18/12 | Vic fair ca + es; Girona market es (ca control) | 1/1, 15/1 |
| exceptions (owner) | winter start ca/es/en and school calendar Catalonia ca/es: **applied 4/12** (44D). Still candidates: Andalusia school; shops Catalonia ca; Letras | 18/12, 1/1 (applied ones) |
