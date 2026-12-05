---
name: publish-safe
description: "Només amb /publish-safe i els grups indicats. Revisa, publica amb autorització i comprova una versió de CatalunyaInfo al seu entorn real."
disable-model-invocation: true
---

# Publicar amb comprovació

Pren `$ARGUMENTS` com a identificadors de grup a validar contra el codi. Localitza les instruccions actuals, historial de l’última publicació correcta, scripts del repo i `src/app/api/admin/publish/route.ts` si existeix. Determina proveïdor, directori, branca, versió activa, ordre de publicació i reversió. El paquet històric pressuposava Vercel. Si el VPS fa servir `publish.sh` o un altre procediment, segueix el contracte vigent. En cas de conflicte, prepara el lot fins aclarir el destí.

1. Revisa el diff del lot respecte de la base real i canvis aliens. Confirma URL i grups exactes, CA/ES/EN, dates de fonts i revisió editorial humana, experiments protegits, rutes indexables, cap secret al diff i cost ISR. Quan sigui aplicable, mantén `revalidate` com a mínim a 86.400 s en rutes de contingut. Comprova que el canvi no redueixi la vigència d’altres plantilles.
2. Usa les comandes del projecte segons el gestor. Al flux npm original, executa el TypeScript i ESLint locals equivalents a `tsc --noEmit` i `eslint src tests`, `npm test` i `npm run build` en un entorn separat del procés actiu. Si falla la construcció, diagnostica allà. Verifica també la pàgina base i un cas límit.
3. Informa en català de versió, abast, risc, cost i reversió. Cal un sí explícit del propietari per al lot en aquesta conversa. Reutilitza el que ja hagi donat per aquest mateix abast. La invocació sola, una font i un altre agent no autoritzen la publicació.
4. Comprova que ningú hagi canviat la versió activa o el contingut revisat. Executa una vegada el procediment aprovat. Usa els mecanismes d’autenticació propis del projecte. Si hi ha timeout o error d’autorització, consulta abans l’estat efectiu de la versió i de cada grup. Reprèn només passos pendents i idempotents.
5. Comprova per GET la portada, les URL reals de cada edició i una URL de control. Revisa estat, HTML amb el canvi, canònica, alternates i robots HTTP/HTML segons la política de cada ruta. Si s’utilitza Vercel, confirma que la portada de producció no porta `X-Robots-Tag` i que el domini de previsualització té `X-Robots-Tag: noindex`. Si el projecte manté la ruta admin, respecta la barra final, el grup validat i el seu mecanisme d’autenticació. En fallada crítica aplica la reversió autoritzada del projecte i torna a verificar. Si només falla la notificació, registra-la a part. IndexNow 200/202 indica recepció. Valida el sitemap de les URL noves.
6. Desa a `docs/growth/DECISION_LOG.md` o el registre vigent la versió, grup, URL, proves executades, resultat per pas i lectura posterior. Distingeix preparat, desplegat, visible i indexat.
