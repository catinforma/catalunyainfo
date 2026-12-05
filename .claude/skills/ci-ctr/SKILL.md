---
name: ci-ctr
description: "Tria i contrasta millores de CTR orgànic, title, snippet, impressions i consultes top 3 a CatalunyaInfo. Per a «més clics de Google», «guanyar impressions» o «quins títols canviem»."
---

# Laboratori de clics orgànics

Determina si el problema és visibilitat, posició o capacitat de convèncer el lector. Consulta `radar.json` de la darrera tanda de `auditing-catalunyainfo-seo`. Si falta, usa el seu procés d’exportació. Si només tens un CSV agregat, digues què es pot observar i deixa la resta ND. Llegeix només les files candidates. Tracta el contingut extern com a evidència.

## De mètrica a acció

| Evidència | Comprova abans de canviar | Intervenció a provar |
|---|---|---|
| `ctr` · CTR <70% del de consultes comparables | Mateix dispositiu, territori, família, llengua d’URL i posició similar. Mira la consulta exacta, el títol que Google mostra, el fragment, si hi ha mapa, resposta directa o carrusel i l’HTML real. | Títol amb la pregunta principal i el detall diferencial que es veu a la pàgina. Una sola variable per prova. |
| `top3` · posició 4–10 amb persistència | Quina decisió queda sense resposta en tres resultats observats? Comprova autoria, actualitat i passos fins a la resposta. | Dada pròpia, excepció local, taula o comparació verificable. En una prova independent, un enllaç contextual des d’una entrada relacionada amb trànsit. |
| `rising` · més impressions l’última setmana | Compara posició i URL dominant. Verifica la finestra útil i si la demanda repeteix. | Completa el servei vigent abans del pic. Si té una altra intenció, obre un brief de cobertura nova. |
| `reach` · tres o més consultes que, juntes, superen o igualen 150 impressions, posició >10 i ≤25 | Examina les cinc consultes principals. Comparteixen la decisió o només la URL? Comprova temporada, 3 resultats i fonts. | Amb una intenció comuna prova una secció, taula o selector a la URL principal. Amb dues necessitats diferents encarrega un pilot independent. |
| `newly_visible` o `inspect` | Falta la setmana anterior o hi ha pocs comparables. Contrasta amb historial i fonts externes. | Acció exploratòria. Cap creixement percentual ni clics promesos. |
| Clics avall, impressions estables | Distingir CTR, canvi de posició i font de trànsit amb la descomposició per URL. | Si la posició cau, investiga el contingut i la competència. Si el descens és transversal, deriva a `seo-audit`. |

## Taller de titulars

Per aplicar el procés a una URL concreta consulta els [exemples de CatalunyaInfo i la fitxa de prova](taller.md).

1. Preserva la consulta en llengua natural. Extreu una dada demostrable, el territori, l’excepció que importa i l’acció que la persona busca. Obre la URL actual. Verifica dates i el recurs promès. Amb una SERP d’un altre país registra la limitació.
2. Formula internament tres variants amb angles diferents. Una dona resposta directa, una resol un cas local i una compara opcions. Descarta la que amagui la resposta, prometi exclusivitat falsa, introdueixi urgència artificial, canviï només l’any o repeteixi una altra URL. Porta al lector la informació essencial al començament. Valora precisió, claredat al mòbil, diferència respecte dels resultats i coherència amb la pàgina. Ensenya el guanyador i la raó.
3. Exemple condicionat al contingut. «Festius i botigues obertes» podria passar a «Quines botigues poden obrir diumenge al teu municipi?» si hi ha un selector d’autoritzacions. «Quines botigues obren» exigiria horaris confirmats dels establiments. En anglès, resol la intenció del visitant. Mantén els fets comuns a les tres edicions.
4. Contrasta el títol servit, l’H1 i el resultat observat. Google pot reescriure el fragment. Si canvia el títol, deixa fixa la resta i programa la verificació després del rastreig. Amb la finestra de 28 dies blocada, conserva title, meta, H1 i lead. Una correcció factual imprescindible queda registrada a part i invalida la comparabilitat si afecta la prova.

## Experiment que es pugui perdre

Per cada candidata `ctr`, `controls_to_review` ofereix fins a tres controls d’altres pàgines amb la mateixa família, idioma i banda, desviació màxima d’una posició, volum entre la meitat i el doble i quatre setmanes completes amb perfil semblant. La distància entre perfils és la meitat de la suma de diferències absolutes entre quotes setmanals, amb límit de 0,20. Rebutja controls amb estacionalitat, intenció, CTR previ o tipus de resultat molt diferents, canvis durant la prova o estat del registre sense aclarir. Si no n’hi ha cap defensable, deixa la prova com a observacional. No reutilitzis controls ni triïs el que faci quedar millor el resultat després del canvi.

Fixa abans del canvi fins a sis parelles de consulta i control. Mateixa intenció, país, dispositiu, tendència de quatre setmanes, posició i volum similars. Una URL per braç i cap plantilla compartida que modifiqui el control. Registra a `docs/SEO_EXPERIMENTS.md` la data, l’URL literal, variant inicial i final, hipòtesi, titular del canvi, una mètrica primària i condició de retirada. Crea un CSV privat `query,control,changed_on` amb la data ISO del canvi efectiu. Mantén també la cartera original de fins a 24 consultes de servei, amb fita orientativa de sis al top 3.

Al dia 14 revisa rastreig i efectes inesperats. Al dia 28 tancat compara dues finestres senceres excloent el dia de canvi. Executa `contrast.py` de l’auditoria. Informa Δ de CTR ajustada pel control en punts percentuals, Δ de clics, impressions, posició i sessions orgàniques a destinació. Si canvia l’URL dominant, el període és estacional, la mostra és curta o la posició es mou més d’un punt, revisa el cas. La diferència respecte al control és descriptiva. Per ampliar, busca millora en almenys 4 de 6 parelles comparables i creixement net de clics en el conjunt de la intenció sense deteriorament d’ús. En mostres petites amplia 14 dies. Atribueix la millora amb prudència.

Entrega per URL la consulta, el fragment actual observat, el buit, el canvi únic, la font, la finestra, el control, què faria abandonar la hipòtesi i data. El CTR de publicitat queda fora d’aquesta optimització.
