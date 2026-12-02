---
name: planning-catalunyainfo-content
description: Planifica el contingut de catalunyainfo.com a partir del calendari previsible de Catalunya, Google Trends, Search Console i les guardes de data del repo. Per a cada tema decideix si s'actualitza un hub, es crea un hub, es fa una notícia o es descarta, escriu el brief (amb grup de publicació i estat de la regla dels 28 dies) i, després d'un esdeveniment, en porta les URLs al hub. S'usa cada matí, els divendres per planificar 6 setmanes, l'endemà d'una vaga o unes eleccions, o quan es demana què publicar, temes, tendències o un brief.
---

# Planificació de contingut — catalunyainfo.com

Principi: cada tema recurrent té una URL permanent (hub) que s'actualitza. L'actualitat serveix per portar lectors als hubs. **2-4 peces al dia, mai més de 4**, i les actualitzacions de hubs van primer.

## On és cada cosa

| A la skill | Al servidor (VPS) |
| --- | --- |
| `/informes/` | `/home/claude/catinfov2/informes/` (no és al git) |
| `/config/hubs.md`, `hubs.txt`, `esdeveniments.txt` | `/home/claude/catinfov2/config/` |
| registre d'experiments | `/home/claude/catinfov2/docs/SEO_EXPERIMENTS.md` |
| grups de publicació | `wants("<grup>")` a `src/app/api/admin/publish/route.ts` |
| `scripts/` d'aquesta skill | còpies de `/home/claude/catinfov2/scripts/` (s'executen des de l'arrel del repo) |

## Prioritat per tipus de contingut

Prioritza el que els AI Overviews de Google no poden respondre sense enviar el clic:

1. Dades en directe (llum per hores, Rodalies, gasolineres, embassaments)
2. Eines (calculadores)
3. Detall local amb dades pròpies (festius per municipi, calendari escolar)
4. Agenda (què fer el cap de setmana)
5. Hubs de servei (vagues, eleccions, Renda, rebaixes, loteria)
6. Explicatius purs: només s'actualitzen, no s'hi inverteix més

Llegeix `/config/hubs.md` per saber quins hubs hi ha i les seves URLs.

## Mode diari (cada matí)

```
- [ ] 1. Guardes de data: python3 -I scripts/date_guards.py --days 7
- [ ] 2. Calendari previsible: vagues convocades, DOGC i BOE del dia, avisos de l'AEMET, incidències de Rodalies i de l'ATM per als 14 dies vinents
- [ ] 3. Hi ha hagut un esdeveniment ahir o abans-d'ahir? → «Després d'un esdeveniment»
- [ ] 4. Trends: trending_now a ES-CT (ca i es, 24 h)
- [ ] 5. Search Console: consultes amb +50% d'impressions de l'última setmana disponible respecte a l'anterior (≥50 impressions)
- [ ] 6. Decidir cada tema (taula de sota)
- [ ] 7. Regla dels 28 dies de cada URL que es toqui (porta)
- [ ] 8. Brief de cada peça aprovada
- [ ] 9. Desar /informes/AAAA-MM-DD-contingut.md
```

**1. Guardes de data.** Els tests del repo fallen el dia que una dada s'ha de tornar a llegir (`*_REREAD_BY`, `*_UNTIL`, `*_AS_OF` + dies). L'script les llista sense executar cap test. Cada guarda que venç en 7 dies és una tasca del calendari: re-lectura de la font oficial, no una peça nova. Les ja vençudes van al capdamunt («mira si el test ja està satisfet»).

**4. Trends.** Des del VPS, `trending_now` de l'MCP `google-trends` funciona; `interest_over_time` sovint torna 429. Si passa, torna-ho a provar una vegada més tard (no en bucle); si torna a fallar, segueix sense i apunta-ho a l'informe.

**5. Search Console.** Amb `scripts/snapshot.py rising 3 30` (taula curta) en lloc del JSON de l'MCP. Les dades arriben amb 2-3 dies de retard: serveixen per detectar temes que creixen durant la setmana, no per a l'última hora.

**7. Regla dels 28 dies.** Per a cada URL que vulguis retitular (title, meta description, H1 o lead):

```bash
python3 -I scripts/seo_window.py --log docs/SEO_EXPERIMENTS.md /ca/guies/... /es/guias/...
```

BLOCAT = aquests quatre elements no es toquen fins a la data indicada (l'owner pot donar una excepció, que es registra). Seccions noves, taules, FAQ, enllaços interns i correccions de dades sempre es poden fer.

## Decisió per tema

| Si el tema… | Decisió |
| --- | --- |
| encaixa en un hub existent | **Actualitzar el hub** i, si és notícia, publicar una peça curta que hi enllaci |
| es repetirà cada mes o cada any | **Crear un hub** amb URL permanent |
| és puntual però té un angle pràctic (què, quan, a qui afecta, què cal fer) | **Notícia**, sempre amb un enllaç a un hub |
| és puntual i no té cap angle pràctic | **Descartar** |

Exemple: «Vaga de Rodalies el 3 de desembre» → actualitzar `/ca/guies/vaga-avui-catalunya/` (calendari i serveis mínims) i `/ca/rodalies/`, i publicar una notícia curta que hi enllaci. No es crea `/vaga-rodalies-3-desembre/` com a pàgina principal.

## Després d'un esdeveniment

Els pics porten els lectors als hubs permanents: el 29N (eleccions), el 80% de les sessions del dia van entrar per les pàgines d'eleccions de cada municipi; les vagues de novembre es van fusionar als hubs de vagues el 28/11 amb 308. L'endemà de l'esdeveniment:

```
- [ ] Inventari de les URLs de l'esdeveniment (ca/es/en)
- [ ] Copiar al hub la informació única de cada URL (secció «anteriors», amb data, font i dades)
- [ ] Proposar a l'owner la redirecció permanent (301/308) de cada URL al hub de la mateixa llengua; mai esborrar
- [ ] Pàgines per municipi: convertir-les a la propera convocatòria amb els resultats com a històric
- [ ] Afegir els termes sense data a config/esdeveniments.txt (l'auditoria els marcarà com a caducats)
- [ ] Treure de títols i descripcions les referències al dia passat (si la finestra de 28 dies ho permet; si no, és correcció de dades)
```

Detall i exemples: [reference/despres-esdeveniment.md](reference/despres-esdeveniment.md).

## Mode planificació (divendres)

Revisa el calendari estacional de les 6 setmanes vinents. Tot el que tingui el pic dins de 4-6 setmanes s'ha de preparar ara. Executa també `date_guards.py --days 42` per veure les re-lectures del període.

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
- URL: <permanent si és hub> (ca / es / en)
- Grup de publicació: <grup a route.ts> | nou grup | només amb el desplegament
- Regla dels 28 dies: LLIURE | BLOCAT fins al AAAA-MM-DD (només cos, taules, FAQ, enllaços) | pàgina nova
- Consulta principal (ca / es): … / …
- Consultes secundàries: …
- Top 3 de Google (consulta principal ca/es, data): què dona cadascun a la primera pantalla, què fan millor que nosaltres, què els falta → què hi posem per superar-los
- title (≤60 car.): …   · meta description: …   (només si la finestra és lliure o la pàgina és nova)
- Resposta en 2 línies: …
- H2: …
- Dades/taula: …
- Fonts oficials: (DOGC, BOE, Generalitat, AEMET, ATM, ajuntament) amb la data de lectura
- Guarda de data: <constant *_REREAD_BY i data> si la dada caduca
- Enllaços interns: surten cap a 3 URLs …; entren des de 2 URLs …
- Imatge: original, ≥1200 px d'amplada, 16:9, mostra …
- Preguntes freqüents (3-5) per a FAQPage: …
```

## Regles

- La IA fa la recerca, el brief i l'esborrany. Una persona revisa, hi afegeix dades i signa. Sense revisió no es publica res: publicar moltes pàgines sense valor afegit és abús de contingut a escala.
- Una pàgina per municipi només es publica si té dades pròpies d'aquell municipi. Mai el mateix text amb el nom canviat.
- Si una dada no es pot verificar en una font oficial, no es publica. Si falta una dada, digues-ho; no l'estimis.
- Res de *clickbait* ni sensacionalisme: Discover ho exclou.
- Cada peça en català, castellà i anglès.
