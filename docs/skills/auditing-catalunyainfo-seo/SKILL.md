---
name: auditing-catalunyainfo-seo
description: Audita el SEO de catalunyainfo.com amb Search Console i GA4 (distància d'atac, CTR baix per posició, canibalització, pàgines en declivi, trànsit base i pes dels hubs) i en treu 10 accions prioritzades. S'usa els dilluns, o quan es demana una auditoria SEO, posicions, CTR o per què ha baixat el trànsit de catalunyainfo.
---

# Auditoria SEO setmanal — catalunyainfo.com

Objectiu: les 10 accions amb més retorn d'aquesta setmana. Millorar pàgines existents va abans que crear-ne de noves.

Copia aquesta llista i marca-la a mesura que avances:

```
- [ ] 1. Exportar Search Console (període actual i anterior)
- [ ] 2. Exportar GA4 (sessions orgàniques diàries)
- [ ] 3. Validar els fitxers
- [ ] 4. Executar scripts/analyze_gsc.py
- [ ] 5. Convertir els resultats en 10 accions
- [ ] 6. Desar l'informe
```

## 1. Exportar Search Console

Amb l'MCP de Search Console, cerca web, dimensions `query` + `page`:

- **Actual**: els 28 dies que acaben fa 3 dies (les dades arriben amb 2-3 dies de retard).
- **Anterior**: els 28 dies previs a aquest període.
- `rowLimit` 25000 i paginar amb `startRow` fins que no tornin files.

Desa-ho a `/informes/dades/AAAA-MM-DD-gsc-actual.csv` i `-gsc-anterior.csv` amb les columnes exactes `query,page,clicks,impressions,position`.

## 2. Exportar GA4

Sessions per dia (`date,sessions`) dels últims 56 dies, amb el filtre `sessionDefaultChannelGroup = Organic Search`. Desa-ho a `/informes/dades/AAAA-MM-DD-ga4-organic.csv`.

## 3. Validar (no continuïs fins que passi)

- Els dos CSV de Search Console tenen files i les 5 columnes.
- Compara la suma de clics del CSV actual amb el total de clics de Search Console del mateix període. Si és inferior al 80%, apunta a l'informe que les consultes anonimitzades no hi són i que l'anàlisi és parcial.
- Si GA4 no ha respost, continua sense `--ga4` i digues-ho a l'informe. No estimis el trànsit base.

## 4. Executar l'script

```bash
python3 scripts/analyze_gsc.py \
  --current /informes/dades/AAAA-MM-DD-gsc-actual.csv \
  --previous /informes/dades/AAAA-MM-DD-gsc-anterior.csv \
  --ga4 /informes/dades/AAAA-MM-DD-ga4-organic.csv \
  --hubs /config/hubs.txt \
  --out /informes/AAAA-MM-DD-auditoria-dades.md --json /informes/AAAA-MM-DD-auditoria.json
```

No recalculis les mètriques a mà. Si l'script falla, llegeix l'error, corregeix l'entrada i torna'l a executar. Si `/config/hubs.txt` no existeix, crea'l amb un prefix d'URL per línia per a cada hub, eina o pàgina de dades en directe de la web.

## 5. Convertir els resultats en accions

Prioritza en aquest ordre:

1. **Canibalització**: fusionar al hub, amb 301 des de les altres URLs.
2. **Distància d'atac**, de més a menys clics potencials.
3. **CTR baix** per a la posició.
4. **Pàgines en declivi**.

Cada acció ha de ser concreta i executable el mateix dia:

- Bé: «/festius-catalunya-2027/ · consulta "festius sabadell 2027" (posició 8,4): afegir l'H2 "Festius de Sabadell 2027" amb la taula de dates i la font de l'ajuntament; enllaçar-la des de /festius-sabadell-2027/. Fins a +210 clics/28d.»
- Malament: «Millorar el contingut de festius.»

Per a cada CTR baix, proposa un `title` de 60 caràcters com a màxim i una meta description. Han d'incloure l'any, una xifra concreta i la resposta, sense *clickbait*. El títol ha de prometre exactament el que dona la pàgina.

## 6. Informe

Desa `/informes/AAAA-MM-DD-auditoria.md` amb aquesta estructura exacta:

```markdown
# Auditoria AAAA-MM-DD
Trànsit base: X sessions/dia (Δ setmanal %, Δ des de l'inici %) · Pes de hubs i eines: Y%
## 10 accions
| # | URL | Consulta | Acció | Impacte (clics/28d) |
## Títols i descripcions nous
## Fusions (URL que es queda ← URLs amb 301)
## Avisos (dades parcials, errors)
```

El valor inicial del trànsit base es guarda a `/informes/base-inicial.md`. Si no existeix, crea'l amb el valor d'avui.

## Regles

- No proposis mai esborrar una URL amb enllaços externs. Si no aporta res, es fusiona amb un 301.
- Màxim 4 peces noves per setmana sortides d'aquesta auditoria.
- Si una dada no hi és, digues-ho i no l'estimis.
- Si el trànsit base cau més d'un 20% en una setmana, abans de proposar canvis de contingut revisa a Search Console les accions manuals i els problemes de seguretat, comprova si hi ha hagut una actualització confirmada de Google i mira si hi ha hagut un desplegament recent.
