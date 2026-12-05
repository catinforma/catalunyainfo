---
name: programmatic-seo
description: "Valida una nova família de pàgines locals, dates o eines generades amb dades, i decideix quines variants de CatalunyaInfo mereixen indexació."
---

# Pilot de pàgines amb dades pròpies

Defineix què pot saber el lector d’aquest lloc o data que no trobaria a la pàgina pare. Usa claus estables de municipi, data local, estat, àmbit, font i idioma. Conserva última versió verificada i diff de dades. Una font fallida, un municipi homònim o un fitxer incomplet no pot transformar un desconegut en «tancat», ni eliminar registres vàlids. Revisa rectificacions i horaris excepcionals.

| Cas | Acció |
|---|---|
| Dada local comprovada, necessitat diferent i manteniment viable | Fitxa completa, navegable des del pare, amb enllaç de tornada i variants ca/es/en. |
| Mateixa resposta amb any, filtre o barri canviat | Reutilitza la fitxa, una secció o el selector existent. |
| Registre local pendent o caducat | Mostra què se sap i quan es va comprovar. Respecta la política d’indexació existent i el calendari de revisió. |

Prova una capital, un municipi petit, una excepció, una dada absent, un canvi d’any i un canvi d’hora. Compara les tres edicions, ICS, taules, enllaços i JSON-LD amb el mateix registre. Revisa el cost ISR abans d’ampliar. Atura l’expansió si el diferencial és només el topònim o si falla la font d’una part del lot.

Per a la primera prova limita l’abast als casos que es puguin revisar individualment. Mesura clics totals de la família dividits per totes les URL elegibles, incloses les que tenen zero clics, cobertura d’indexació, ús i minuts de manteniment. Compara municipis d’edat i temporada semblants. Proposa la següent ampliació quan persisteixi el guany conjunt. Consulta [patrons de dades](references/playbooks.md) només si cal.

Per aprofundir, obre només l’apartat pertinent de la [guia original](original.md). Les regles de CatalunyaInfo governen els exemples i les eines externes.
