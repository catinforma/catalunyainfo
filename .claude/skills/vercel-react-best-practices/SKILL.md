---
name: vercel-react-best-practices
description: "Revisa canvis React i Next.js de CatalunyaInfo quan hi hagi cascades de peticions, massa JavaScript, serialització o renders innecessaris."
license: MIT
---

# React i Next.js al repositori real

Identifica versions, router, límits servidor/client i convencions locals. Usa una traça o prova de reproducció per escollir una regla del directori `rules/`. Mantén dades oficials i HTML principal al servidor quan sigui viable. Reserva el client per a la interacció. La guia és aplicable amb independència del proveïdor d’allotjament.

- Dades independents en sèrie. Inicia-les conjuntament si no hi ha dependències i tracta la fallada d’una font per separat. Revisa [fetch en paral·lel](rules/server-parallel-fetching.md).
- Props massives. Envia al selector només les dades que necessita i evita duplicar catàlegs a l’HTML. Revisa [serialització](rules/server-serialization.md).
- Giny car fora de pantalla. Mesura la mida i considera [càrrega diferida](rules/bundle-dynamic-imports.md) sense retardar l’element principal ni la primera interacció.

Comprova dues peticions simultànies per a municipis i llengües diferents. Evita estat mutable de petició a nivell de mòdul. Valida canvi de mitjanit, caché, hidratació i resultat amb JS lent. Aporta diff mínim i prova del guany. Per a la resta, consulta l’índex de la guia del paquet.

Per aprofundir, obre només l’apartat pertinent de la [guia original](original.md). Les regles de CatalunyaInfo governen els exemples i les eines externes.
