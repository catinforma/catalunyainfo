---
name: auditing-catalunyainfo-seo
description: Audita el SEO de catalunyainfo.com amb Search Console i GA4 (distància d'atac, CTR baix per posició, canibalització, pàgines en declivi, trànsit base i pes dels hubs) i en treu 10 accions prioritzades que respecten la regla dels 28 dies. S'usa els dilluns, o quan es demana una auditoria SEO, posicions, CTR o per què ha baixat el trànsit de catalunyainfo.
---

# Auditoria SEO setmanal — catalunyainfo.com

Objectiu: les 10 accions amb més retorn d'aquesta setmana. Millorar pàgines existents va abans que crear-ne de noves.

## On és cada cosa

| A la skill | Al servidor (VPS) |
| --- | --- |
| `/informes/` | `/home/claude/catinfov2/informes/` (no és al git) |
| `/informes/dades/` | `/home/claude/catinfov2/informes/dades/` |
| `/config/` | `/home/claude/catinfov2/config/` (`hubs.txt`, `hubs.md`, `esdeveniments.txt`) |
| registre d'experiments | `/home/claude/catinfov2/docs/SEO_EXPERIMENTS.md` |
| `scripts/` d'aquesta skill | còpies de `/home/claude/catinfov2/scripts/` (allà és on s'executen) |

Host canònic: `https://www.catalunyainfo.com` (amb www; el domini sense www fa 308). `D` = data de l'export (avui).

Copia aquesta llista i marca-la a mesura que avances:

```
- [ ] 1. Exportar (un sol script)
- [ ] 2. Validar les dades (porta: no continuïs si falla)
- [ ] 3. Executar analyze_gsc.py
- [ ] 4. Comprovar la regla dels 28 dies
- [ ] 5. Convertir els resultats en 10 accions
- [ ] 6. Desar l'informe
```

## 1. Exportar

Des de l'arrel del repo, amb el Python que té les llibreries de Google:

```bash
cd /home/claude/catinfov2
PY=~/.local/share/pipx/venvs/mcp-search-console/bin/python
$PY scripts/export_audit_data.py
```

Escriu a `informes/dades/`: `D-gsc-actual.csv` i `D-gsc-anterior.csv` (consulta+pàgina), `D-gsc-pagines-actual.csv` i `D-gsc-pagines-anterior.csv` (només pàgina), `D-gsc-totals.csv` i `D-ga4-organic.csv`. Període actual: els 28 dies que acaben fa 3 dies; anterior: els 28 previs.

Fes servir l'script i no l'MCP de Search Console: el JSON de l'MCP omple el context i no pagina. Si l'script falla per credencials, digues-ho a l'informe i para: no estimis res. Sense servidor (claude.ai), demana a l'owner aquests sis CSV.

## 2. Validar (porta)

- Els sis fitxers existeixen i tenen files.
- L'script imprimeix la cobertura de cada fitxer. Normal en aquesta web: consulta+pàgina ≈ 17% dels clics (consultes anonimitzades), pàgina ≈ 100%. Si **pàgina** < 80%, para i investiga l'export.
- Si GA4 no ha respost, continua sense `--ga4` i digues-ho. No estimis el trànsit base.

## 3. Executar l'script

```bash
D=AAAA-MM-DD; I=informes/dades/$D
python3 -I scripts/analyze_gsc.py \
  --current $I-gsc-actual.csv --previous $I-gsc-anterior.csv \
  --pages-current $I-gsc-pagines-actual.csv --pages-previous $I-gsc-pagines-anterior.csv \
  --totals $I-gsc-totals.csv --ga4 $I-ga4-organic.csv \
  --hubs config/hubs.txt --events config/esdeveniments.txt \
  --experiments docs/SEO_EXPERIMENTS.md \
  --out informes/$D-auditoria-dades.md --json informes/$D-auditoria.json
```

No recalculis les mètriques a mà ni normalitzis els CSV abans: l'script ja fusiona els `#fragments`, passa el domini sense www a www, descarta les parelles ca/es/en com a canibalització i marca les files **caducades**. Si falla, llegeix l'error, corregeix l'entrada i torna'l a executar. Què fa cada taula i amb quines dades: [reference/llegir-resultats.md](reference/llegir-resultats.md).

Tests de l'script (stdlib, 1 s): `python3 -I -m unittest discover -s scripts/tests`.

## 4. Regla dels 28 dies (porta)

La columna «Finestra de 28 dies» de la taula de CTR baix ja ho diu per a cada URL. Per a qualsevol altra URL a la qual vulguis canviar title, meta description, H1 o lead:

```bash
python3 -I scripts/seo_window.py --log docs/SEO_EXPERIMENTS.md /es/guias/... /ca/guies/...
```

- **BLOCAT**: no proposis el canvi com a acció. Posa'l a «Bloquejats» amb la data en què es desbloqueja. L'owner pot donar una excepció; si la dona, es registra com a entrada pròpia.
- El parser és conservador (una URL només citada en una entrada també compta). Si el tipus és `?`, llegeix l'entrada abans de decidir.
- Seccions noves, taules, FAQ, schema, enllaços interns i correccions de dades sempre es poden fer.

## 5. Convertir els resultats en accions

Prioritza en aquest ordre:

1. **Canibalització** (mateixa llengua): fusionar al hub, amb 301/308 des de les altres URLs.
2. **Distància d'atac**, de més a menys clics potencials. Només files vigents.
3. **CTR baix** per a la posició, només si la finestra és lliure.
4. **Pàgines en declivi**, només si l'script no diu «NO FIABLE».

Files **caducades** (consulta o URL d'una data o esdeveniment passat): no en facis cap acció, excepte una fusió/redirecció al hub permanent. Després d'un esdeveniment, el que es guanya és concentrar l'autoritat al hub per a la propera vegada.

Cada acció ha de ser concreta i executable el mateix dia:

- Bé: «/festius-catalunya-2027/ · consulta "festius sabadell 2027" (posició 8,4): afegir l'H2 "Festius de Sabadell 2027" amb la taula de dates i la font de l'ajuntament; enllaçar-la des de /festius-sabadell-2027/. Fins a +210 clics/28d.»
- Malament: «Millorar el contingut de festius.»

Per a cada CTR baix amb finestra lliure, proposa un `title` de 60 caràcters com a màxim i una meta description. Han d'incloure l'any, una xifra concreta i la resposta, sense *clickbait*. El títol ha de prometre exactament el que dona la pàgina, i cada xifra ha de sortir de la pàgina en directe (llegida avui).

## 6. Informe

Desa `/informes/AAAA-MM-DD-auditoria.md` amb aquesta estructura exacta:

```markdown
# Auditoria AAAA-MM-DD
Trànsit base: X sessions/dia (Δ setmanal %, Δ des de l'inici %) · Senyal ràpid (7 dies sense pic): Z · Pes de hubs i eines: Y% (per pàgina)
Cobertura: consulta+pàgina N% · pàgina M%
## 10 accions
| # | URL | Consulta | Acció | Impacte (clics/28d) |
## Títols i descripcions nous (només finestres lliures)
## Bloquejats per la regla dels 28 dies (URL · canvi proposat · es pot fer des de)
## Fusions (URL que es queda ← URLs amb 301)
## Avisos (dades parcials, període anterior no fiable, caducades, errors)
```

El valor inicial del trànsit base és a `/informes/base-inicial.md` (945 sessions/dia el 28/11/2026). Compara sempre amb la mateixa definició; el senyal ràpid serveix per veure el canvi abans que la finestra de 28 dies.

## Regles

- No proposis mai esborrar una URL. Si no aporta res, es fusiona amb un 301 (o el 308 del middleware).
- Màxim 4 peces noves per setmana sortides d'aquesta auditoria; mai contingut massiu ni pàgines per municipi sense dades pròpies.
- Si una dada no hi és, digues-ho i no l'estimis.
- Els impactes són sostres, no previsions: escriu-ho així.
- Si el trànsit base cau més d'un 20% en una setmana, abans de proposar canvis de contingut revisa a Search Console les accions manuals i els problemes de seguretat, comprova si hi ha hagut una actualització confirmada de Google i mira si hi ha hagut un desplegament recent.
- Fusions i 301: proposa-les; les fa la persona o un worker amb el vistiplau de l'owner.
