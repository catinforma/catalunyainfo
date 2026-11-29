# Després d'un esdeveniment

## Per què

Una vaga o unes eleccions generen consultes amb data («vaga 26 de novembre», «huelga 17N»). Durant uns dies, aquestes URLs dominen la distància d'atac de l'auditoria, però la consulta ja no es tornarà a fer. El valor que queda és l'autoritat i els enllaços que han guanyat: s'han de concentrar al hub permanent, que és el que rebrà la cerca de la propera vegada.

## Casos reals

**Vagues de novembre de 2026 (11N, 17N, 19N, 20N, 26N).** El 28/11 es van redirigir 63 URLs de vagues (ca/es/en) al hub de vagues de la mateixa llengua amb una redirecció permanent (308), amb seccions «Vagues anteriors» / «Huelgas anteriores» / «Past strikes» on es va copiar la data, qui convocava, els serveis mínims i la font de cada vaga. Registre: entrada del 2026-11-28 a `docs/SEO_EXPERIMENTS.md` («Strike event pages merged…»).

**Eleccions generals del 29N.** El dia de les eleccions, el 80% de les sessions van entrar per les pàgines d'eleccions de cada municipi. Aquestes pàgines no es fusionen: tenen dades pròpies de cada municipi. Es converteixen a la propera convocatòria, amb els resultats del 29N com a històric. Les guies de vot («how to vote», «cómo votar») passen al hub d'eleccions i s'actualitzen quan hi hagi convocatòria oficial al BOE. No posis cap data de les properes eleccions fins que sigui oficial.

## Passos

1. **Inventari**: llista les URLs de l'esdeveniment a les tres llengües (Search Console per pàgina, `scripts/snapshot.py page <fragment> 28`, o `config/hubs.md` «Possibles canibalitzacions»).
2. **Contingut únic al hub**: abans de redirigir, copia al hub el que només tenia la pàgina de l'esdeveniment (dates, serveis mínims, resultats, font i data de lectura).
3. **Redirecció**: proposa-la a l'owner. És permanent (301 o 308), a la mateixa llengua. Mai esborrar.
4. **Municipis**: si la família té una pàgina per municipi amb dades pròpies, converteix-la a la propera convocatòria i conserva l'històric. Sense dades pròpies, no hi ha pàgina per municipi.
5. **`config/esdeveniments.txt`**: afegeix-hi els termes que es cerquen sense data (`2026-11-29|how to vote`), perquè l'auditoria els marqui com a caducats.
6. **Títols i descripcions**: treure el dia passat. Si la URL és dins la finestra de 28 dies (`scripts/seo_window.py`), es fa com a correcció de dades i es registra.
7. **Guardes de data**: si el contingut convertit té dades que caduquen, afegeix-hi un test amb `*_REREAD_BY` com els que ja hi ha.
