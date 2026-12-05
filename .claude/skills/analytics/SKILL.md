---
name: analytics
description: "Implementa o revisa mesura GA4, embuts, atribució, UTM i duplicats a CatalunyaInfo. Per al balanç de lectors i ingressos usa analyzing-catalunyainfo-readers."
---

# Mesura d’una decisió

Comença pel recorregut i el codi existent. Escriu en una línia la hipòtesi, unitat, numerador, denominador, finestres i segments. Per al calendari municipal, mesura sessions consentides amb el mòdul vist → sessions amb selecció → sessions amb clic ICS → retorn observat. Un clic de subscripció només demostra intenció. Deduplica per sessió i comprova rerender, hidratació i navegació de Next.js.

Reutilitza els noms d’esdeveniment i els paràmetres de baixa cardinalitat. Exclou identificadors personals, imports introduïts, adreces concretes i consultes lliures dels paràmetres. Comprova abans i després del consentiment, denegació, canvi de pàgina i un clic repetit sense tocar la CMP ni AdSense. Fes servir una sessió de prova i registra quins esdeveniments realment arriben.

Empra origen/mitjà de sessió per a adquisició, primera entrada per a cohorts i UTM només per a campanyes entrants. Mantén separats canal de WhatsApp, botons de compartir i directe. Si falta una dimensió històrica, marca ND. Informa del canvi de definició en una sèrie trencada. Consulta [implementació GA4](references/ga4-implementation.md) per a detalls del SDK i prioritza la configuració real.

Per aprofundir, obre només l’apartat pertinent de la [guia original](original.md). Les regles de CatalunyaInfo governen els exemples i les eines externes.
