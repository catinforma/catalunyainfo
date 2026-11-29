# Com llegir `auditoria-dades.md`

## Contingut

- Quines dades fa servir cada taula
- Cobertura i dades anonimitzades
- Caducades
- Canibalització i llengües
- Declivi i període anterior
- Trànsit base i senyal ràpid
- Pes de hubs
- Lliçons de la primera auditoria (28-29 nov 2026)

## Quines dades fa servir cada taula

| Taula | Dades | Per què |
| --- | --- | --- |
| CTR per franja (consulta+pàgina) | `gsc-actual` | referència del top 3 per a la distància d'atac |
| CTR per franja (pàgina) | `gsc-pagines-actual` | referència per al CTR baix per pàgina (mateix nivell d'agregació) |
| Distància d'atac | `gsc-actual` | cal la consulta |
| CTR baix | `gsc-pagines-actual` | ~100% dels clics |
| Canibalització | `gsc-actual` | cal la consulta |
| Declivi | `gsc-pagines-actual` vs `-anterior` | ~100% dels clics |
| Pes de hubs | `gsc-pagines-actual` + `config/hubs.txt` | ~100% dels clics |

Sense `--pages-current`, l'script torna al comportament v1 (tot amb consulta+pàgina) i ho avisa.

## Cobertura i dades anonimitzades

Search Console amaga les consultes poc freqüents. A catalunyainfo, les files consulta+pàgina sumen ≈17% dels clics; les de pàgina, ≈100% (les consultes amagades compten igualment a la seva pàgina). Per això la distància d'atac i la canibalització són una mostra, i el CTR baix, el declivi i el pes de hubs són complets. L'script avisa de qualsevol fitxer per sota del 80%.

## Caducades

Una fila és **caducada** quan la consulta o l'URL conté una data passada («vaga 26 de novembre», `huelga-17-noviembre`, «11N») o un terme de `config/esdeveniments.txt` amb la data ja passada. Una data sense any es llegeix a l'any de l'auditoria, o a l'anterior si quedaria més de 60 dies endavant; si el text porta un any («festivos 2027 1 de marzo»), es fa servir aquest.

Després d'un esdeveniment, les seves URLs dominen la distància d'atac uns dies. No hi facis accions de títol ni de contingut: només fusió/redirecció al hub. Afegeix a `esdeveniments.txt` els esdeveniments que es cerquen sense data (eleccions, castanyada…), amb el format `AAAA-MM-DD|terme`.

## Canibalització i llengües

Les versions /ca/, /es/ i /en/ d'una pàgina són alternatives hreflang, no rivals. L'script només compta com a rivals URLs de la mateixa llengua (primer segment del camí). Si algun dia hi ha un fitxer de parelles hreflang (`--hreflang`, un grup per línia), substitueix l'heurística: llavors dues URLs de llengües diferents que no són alternatives sí que compten com a rivals.

Que la versió /es surti per a una consulta en català no és canibalització: és un senyal per revisar l'hreflang o els enllaços interns d'aquella pàgina.

## Declivi i període anterior

Si el període anterior té menys del 25% dels clics de l'actual, la web era massa jove: l'script titula la taula «NO FIABLE» i no se'n fan accions. Abans de proposar res per declivi, mira si és temporada (bolets, castanyada): un hub anual que baixa en acabar la temporada no es toca, només se'n posa l'estat.

## Trànsit base i senyal ràpid

- **Trànsit base**: mediana de sessions orgàniques diàries (GA4, Organic Search) dels últims 28 dies complets, sense els dies de pic (> 2 × mediana). És el KPI del pla 2027.
- **Senyal ràpid**: mediana dels 7 dies sense pic més recents. Reacciona abans; no substitueix la base.

## Pes de hubs

Prefixos de `config/hubs.txt` (amb www). Les seccions d'explicatius hi són comentades amb `#`: no compten al KPI «hubs, eines i dades en directe». Si cap URL coincideix, l'script avisa (sol ser un prefix sense www).

## Lliçons de la primera auditoria (28-29 nov 2026)

- Consulta+pàgina cobria el 17,1% dels clics; per pàgina, el 100%. Pes de hubs: 22,0% (consulta+pàgina) vs 32,1% (pàgina).
- Els `#fragments` (enllaços de salt) inflaven el CTR baix i la canibalització.
- 5 de les 15 canibalitzacions eren parelles ca/es de la mateixa pàgina.
- L'octubre tenia 2.345 clics contra 62.677 al novembre: declivi no fiable.
- Les vagues (11N, 17N, 20N, 26N) omplien la distància d'atac; es van fusionar als hubs de vagues el 28/11 amb 308.
- La majoria de propostes de títol estaven dins la finestra de 28 dies; l'owner en va donar excepció el 29/11.
