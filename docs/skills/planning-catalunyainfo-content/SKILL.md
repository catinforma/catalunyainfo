---
name: planning-catalunyainfo-content
description: Planifica el contingut de catalunyainfo.com a partir del calendari previsible de Catalunya, Google Trends i Search Console. Per a cada tema decideix si s'actualitza un hub, es crea un hub, es fa una notícia o es descarta, i escriu el brief. S'usa cada matí, els divendres per planificar 6 setmanes, o quan es demana què publicar, temes, tendències o un brief.
---

# Planificació de contingut — catalunyainfo.com

Principi: cada tema recurrent té una URL permanent (hub) que s'actualitza. L'actualitat serveix per portar lectors als hubs. Màxim 4 peces al dia, i les actualitzacions de hubs van primer.

## Prioritat per tipus de contingut

Prioritza el que els AI Overviews de Google no poden respondre sense enviar el clic:

1. Dades en directe (llum per hores, Rodalies, gasolineres, embassaments)
2. Eines (calculadores)
3. Detall local amb dades pròpies (festius per municipi, calendari escolar)
4. Agenda (què fer el cap de setmana)
5. Hubs de servei (vagues, eleccions, Renda, rebaixes, loteria)
6. Explicatius purs: només s'actualitzen, no s'hi inverteix més

Llegeix `/config/hubs.md` per saber quins hubs hi ha i les seves URLs. Si no existeix, crea'l a partir del menú de la web.

## Mode diari (cada matí)

```
- [ ] 1. Calendari previsible: vagues convocades, DOGC i BOE del dia, avisos de l'AEMET, incidències de Rodalies i de l'ATM per als 14 dies vinents
- [ ] 2. Trends (si l'MCP respon): temes en creixement a ES-CT, en català i en castellà, de les últimes 24 hores
- [ ] 3. Search Console: consultes amb +50% d'impressions de l'última setmana disponible respecte a l'anterior (≥50 impressions)
- [ ] 4. Decidir cada tema (taula de sota)
- [ ] 5. Brief de cada peça aprovada
- [ ] 6. Desar /informes/AAAA-MM-DD-contingut.md
```

Si l'MCP de Trends falla, segueix sense Trends i apunta-ho a l'informe. Les dades de Search Console arriben amb 2-3 dies de retard: serveixen per detectar temes que creixen durant la setmana, no per a l'última hora.

## Decisió per tema

| Si el tema… | Decisió |
| --- | --- |
| encaixa en un hub existent | **Actualitzar el hub** i, si és notícia, publicar una peça curta que hi enllaci |
| es repetirà cada mes o cada any | **Crear un hub** amb URL permanent |
| és puntual però té un angle pràctic (què, quan, a qui afecta, què cal fer) | **Notícia**, sempre amb un enllaç a un hub |
| és puntual i no té cap angle pràctic | **Descartar** |

Exemple: «Vaga de Rodalies el 3 de desembre» → actualitzar `/vagues-catalunya/` (calendari i serveis mínims) i `/rodalies-avui/`, i publicar una notícia curta que hi enllaci. No es crea `/vaga-rodalies-3-desembre/` com a pàgina principal.

## Mode planificació (divendres)

Revisa el calendari estacional de les 6 setmanes vinents. Tot el que tingui el pic dins de 4-6 setmanes s'ha de preparar ara:

| Mes | Temes |
| --- | --- |
| Gener | Rebaixes, pensions i SMI, IRPF, festius de l'any |
| Febrer | Carnaval, preparació de la Renda |
| Març | Canvi d'hora, Setmana Santa |
| Abril | Renda, Sant Jordi |
| Maig | Preinscripció escolar, PAU |
| Juny | Notes de la PAU, Sant Joan, beques |
| Juliol-agost | Platges, festes majors, calor, incendis |
| Setembre | Diada, inici de curs, la Mercè |
| Octubre | Canvi d'hora, Tots Sants, castanyada |
| Novembre | Black Friday, festius de l'any següent |
| Desembre | Loteria, fires, Puríssima, Cap d'Any |

## Plantilla de brief (fes-la servir sempre)

```markdown
### <Títol de treball>
- Decisió: actualitzar hub | hub nou | notícia
- URL: <permanent si és hub>
- Consulta principal (ca / es): … / …
- Consultes secundàries: …
- title (≤60 car.): …   · meta description: …
- Resposta en 2 línies: …
- H2: …
- Dades/taula: …
- Fonts oficials: (DOGC, BOE, Generalitat, AEMET, ATM, ajuntament)
- Enllaços interns: surten cap a 3 URLs …; entren des de 2 URLs …
- Imatge: original, ≥1200 px d'amplada, 16:9, mostra …
- Preguntes freqüents (3-5) per a FAQPage: …
```

## Regles

- La IA fa la recerca, el brief i l'esborrany. Una persona revisa, hi afegeix dades i signa. Sense revisió no es publica res: publicar moltes pàgines sense valor afegit és abús de contingut a escala.
- Una pàgina per municipi només es publica si té dades pròpies d'aquell municipi. Mai el mateix text amb el nom canviat.
- Si una dada no es pot verificar en una font oficial, no es publica.
- Res de *clickbait* ni sensacionalisme: Discover ho exclou.
