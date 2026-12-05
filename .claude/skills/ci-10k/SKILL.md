---
name: ci-10k
description: "Dirigeix una tanda de creixement de CatalunyaInfo. Executa /ci-10k avui, setmana, revisio o implementa amb l’abast indicat."
disable-model-invocation: true
---

# Direcció de creixement

Llegeix `$ARGUMENTS` com a encàrrec. Respon en català. Si falta mode, fes «avui». Evita obrir tots els manuals. Abans de canviar res, localitza el directori del projecte, les instruccions vigents, `informes/PLA-10K.md`, l’última tanda i els experiments actius. Adapta les dates a Europe/Madrid. Una dada de l’informe antic és històrica.

## Modes

- **avui** · consulta la darrera exportació usable i `planning-catalunyainfo-content`. Atén guardes vençudes i tria una oportunitat d’impressions, una de CTR orgànic i una de retorn si hi ha proves. Presenta les decisions. Si una ja està resolta, salta-la.
- **setmana** · encarrega a `auditing-catalunyainfo-seo` una sola exportació amb `--growth`. Passa el directori, la cobertura i la data a `ci-ctr`. Integra les conclusions al tauler dels dilluns. El primer dilluns inclou `analyzing-catalunyainfo-readers`. Els divendres afegeix el calendari de sis setmanes. Reutilitza el lot si és el mateix tall.
- **revisio** · aplica el protocol de `ci-ctr` a la mostra original i els controls. Decideix mantenir, estendre, corregir o esperar. Mostra també les proves fallides i el cost d’actualitzar cada família.
- **implementa** · treballa només els canvis autoritzats. Assigna una URL i fitxers per responsable. Revisa el resultat al mòbil i les tres edicions. Les dades sensibles passen per `verify-official-source`. Deixa el lot preparat per a la invocació manual de `/publish-safe` i la revisió del titular.

## Equip ajustat a la feina

El cap, Opus high si està disponible, resol prioritats i integra. Per una consulta senzilla treballa directament. Per treballs independents delega en paral·lel fins a tres paquets. Sonnet high analitza GSC i GA4, Sonnet high contrasta demanda i fonts, Haiku amb esforç baix si l’admet, o l’ajust predeterminat, inventaria URL, idiomes i enllaços. En implementació substitueix inventari per Sonnet medium d’enginyeria. Dona a cada agent objectiu, inputs comuns, fitxers exclusius, límits i prova d’acceptació. Reserva al cap els fitxers compartits. El verificador rep la peça i els originals, i torna a calcular el cas més delicat. Si falten eines, redueix l’equip i informa dels models realment utilitzats.

## Decisions amb dades

Mesura **sessions GA4 totals** per dia, dies ≥10.000/28, mediana ordinària amb calendari preregistrat i sessions d’entrada per família. Compara 1.500, 3.000, 5.000 i 10.000 amb la mateixa definició. Mostra separadament clics web GSC, CTR ponderat, consultes fixes al top 3 i canal propi. Relaciona cada acció amb sessions incrementals observables o escenari etiquetat. Evita sumar cohorts, URL, canals o escenaris solapats. Si queda curta la demanda, encarrega a `content-strategy` una nova família recurrent. La quota d’altres canals només creix de forma útil si també pugen les seves sessions.

Entrega una taula curta amb problema, consulta, URL, dada amb període, canvi, responsable i lectura. Tanca amb la millor acció implementable, mètrica de control i data de decisió. Un informe buit de canvis és correcte quan totes les candidates estan bloquejades o manquen proves. Conserva l’evidència al registre privat habitual. No enviïs missatges ni activis automatitzacions amb aquesta ordre.
