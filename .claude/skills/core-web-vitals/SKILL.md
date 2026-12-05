---
name: core-web-vitals
description: "Investiga LCP, INP i CLS de camp o laboratori a CatalunyaInfo, especialment salts d’anuncis, càrrega mòbil i interaccions en eines."
license: MIT
---

# Diagnòstic per element i plantilla

Recull dades de camp al p75 per dispositiu i període amb prou mostra. Separa origen i URL. Referències de bona experiència, LCP ≤2,5 s, INP ≤200 ms i CLS ≤0,10. En laboratori fes diverses passades equivalents en una guia de trànsit, una eina i una pàgina de control. Registra dispositiu, perfil, memòria cau, consentiment i càrrega tardana. Conserva la traça i l’element concret.

- [LCP](references/LCP.md). Mesura TTFB, espera abans de demanar el recurs, descàrrega i espera fins al render. Corregeix primer la fase dominant. Distingeix una imatge d’un bloc de text.
- [INP](references/INP.md). Reprodueix obrir el selector, triar un municipi i calcular. Identifica espera d’entrada, execució i pintura. Una interacció sintètica és un diagnòstic de laboratori.
- [CLS](references/CLS.md). Espera prou per veure anuncis i dades tardanes. Identifica el node que es mou i l’element desencadenant. Contrasta una sessió normal amb una de laboratori sense anuncis. Separa espai reservat, ancoratge i vinyeta.

Compara abans i després amb la mateixa configuració. Conserva CMP, codi AdSense i blocs PVPC. Si el format depèn del compte, deixa la decisió al titular. Reporta efecte mesurat i data per revisar usuaris reals. No atribueixis una pujada de rànquing a una traça.

Per aprofundir, obre només l’apartat pertinent de la [guia original](original.md). Les regles de CatalunyaInfo governen els exemples i les eines externes.
