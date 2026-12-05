---
name: performance
description: "Analitza xarxa, TTFB, memòria cau, volum HTML/JS, imatges i temps de resposta del web de CatalunyaInfo amb evidència reproduïble."
license: MIT
---

# Rendiment abans d’optimitzar

Mostreja una pàgina pesada, una guia normal i una eina. Mesura GET inicial i repetició amb caché, cost de JS propi i de tercers, imatges i temps fins a la resposta útil. Distingir CDN HIT, MISS i origen. Consulta agregats de latència p95 i errors només quan existeixin. Un dia de pic requereix la seva pròpia evidència. Evita càrrega artificial a producció.

Segueix la cascada de peticions i una traça del fil principal. Identifica el recurs o feina dominant. Comprova si es carrega el mateix conjunt de dades dues vegades, si la font oficial bloqueja l’HTML, si s’hidrata una taula estàtica o si una imatge competeix amb el contingut visible. Tria una sola millora mesurable. Respecta la vigència de dades i la política ISR.

Verifica equivalentment una fallada de font i una petició amb dades antigues. Conserva la resposta indexable i marca la data real. Mantén la CMP i AdSense. Reporta mediana de passades, dispersió i evidència pendent de camp. [Mesura](references/MEASUREMENT.md) i [dades reals](references/RUM.md).

Per aprofundir, obre només l’apartat pertinent de la [guia original](original.md). Les regles de CatalunyaInfo governen els exemples i les eines externes.
