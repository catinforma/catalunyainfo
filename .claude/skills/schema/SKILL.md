---
name: schema
description: "Selecciona i valida JSON-LD de guia, notícia, esdeveniment, breadcrumb o eina de CatalunyaInfo i detecta divergències amb el contingut visible."
---

# Entitat i contingut visible

Identifica què representa la URL i els generadors heretats del layout. Fes servir WebPage o Article per a una guia editorial segons el cas, NewsArticle per una notícia real i Event per una activitat individual concreta quan en compleixi les condicions. Un calendari de festius no és una llista de festivals. Una pregunta freqüent pot formar part del text sense generar marcatge.

Extreu tots els blocs JSON-LD de l’HTML final. Contrasta identificadors, nom, URL, llengua, autor real, dates i fus, ubicació, estat, imatges i ruta de navegació amb la pàgina. Conserva l’editor comú, una canònica per edició i la identitat de l’esdeveniment quan canvia d’hora. Comprova un cas ajornat, cancel·lat o sense data, segons el tipus.

Valida JSON i vocabulari, i comprova l’elegibilitat específica amb la [documentació vigent de Google](https://developers.google.com/search/docs/appearance/structured-data/sd-policies). Reporta per separat sintaxi, concordança visible i tipus de resultat compatible. Els [exemples](references/schema-examples.md) serveixen com a patró després de verificar els camps.

Per aprofundir, obre només l’apartat pertinent de la [guia original](original.md). Les regles de CatalunyaInfo governen els exemples i les eines externes.
