---
name: analyzing-catalunyainfo-readers
description: Informe mensual de catalunyainfo.com sobre el perfil del lector (GA4), el rendiment del canal de WhatsApp i dels botons de compartir per UTM, les pàgines per sessió i l'RPM d'AdSense per URL, amb alerta de trànsit invàlid i recomanacions que compleixen les polítiques d'AdSense. S'usa el primer dilluns de cada mes, o quan es pregunta per l'audiència, el WhatsApp, els ingressos, l'RPM, el CTR o els anuncis.
---

# Lector i ingressos — informe mensual

Ingressos = visites × pàgines per visita × RPM. Aquest informe mesura els dos últims factors i el canal de WhatsApp. L'objectiu és l'RPM, no el CTR dels anuncis.

## On és cada cosa

| A la skill | Al servidor (VPS) |
| --- | --- |
| `/informes/`, `/informes/dades/` | `/home/claude/catinfov2/informes/` i `.../informes/dades/` (no són al git) |
| `scripts/` | `/home/claude/catinfov2/scripts/` (s'executen des de l'arrel del repo) |
| GA4 | propietat `properties/554310792` |
| AdSense | MCP `adsense`, compte `pub-3574717751788007`, només lectura; dades des del **24/11/2026** |
| Referència AdSense | `/informes/2026-11-29-adsense-base.md` (24-28/11: RPM de pàgina 2,15 €, CTR de pàgina 2,46%) |

`PY=~/.local/share/pipx/venvs/mcp-search-console/bin/python` (té les llibreries de Google). Fes servir els scripts, que imprimeixen taules curtes, en lloc del JSON cru de l'MCP de GA4.

```
- [ ] 1. GA4: audiència, canal de WhatsApp, pàgines d'entrada
- [ ] 2. AdSense: per dia i per URL → adsense_trend.py
- [ ] 3. Validar (porta)
- [ ] 4. Analitzar
- [ ] 5. Escriure l'informe amb 5 accions
```

## 1. GA4

```bash
cd /home/claude/catinfov2
$PY scripts/snapshot.py audience 30      # dispositiu, país, ciutat, idioma, edat, gènere, canal
$PY scripts/snapshot.py channel 30       # WhatsApp: utm_source=whatsapp, utm_medium=canal, per dia i pàgina
$PY scripts/snapshot.py landing AAAA-MM-DD AAAA-MM-DD   # pàgines/sessió per família d'entrada
```

Repeteix-ho per als 30 dies anteriors per tenir la Δ mensual. Desa la sortida a `/informes/dades/AAAA-MM-lector-*.txt`. Per a nous/recurrents i per als botons de compartir, una consulta petita a l'MCP de GA4 (`run_report`): `newVsReturning` × `sessionDefaultChannelGroup`, i `sessionSource` amb el filtre `sessionMedium = share`.

**Etiquetes UTM** (des del 29/11/2026; abans, GA4 tenia **0 sessions** de WhatsApp en 28 dies):

- Publicacions del canal: `utm_source=whatsapp&utm_medium=canal&utm_campaign=AAAA-MM-DD` (codi: `src/lib/share/channel-message.ts`). Cada dia és una campanya.
- Botons de compartir: `utm_source=<xarxa>&utm_medium=share` (`src/lib/share/links.ts`).
- Missatges manuals: `python3 scripts/wa_utm.py < missatge.txt` abans d'enviar-los.

## 2. AdSense

Amb l'MCP `adsense`, eina `adsense_generate_report`, el mateix període (mai abans del 24/11/2026):

- Per dia: dimensió `DATE`; mètriques `ESTIMATED_EARNINGS`, `PAGE_VIEWS`, `PAGE_VIEWS_RPM`, `IMPRESSIONS`, `CLICKS`, `PAGE_VIEWS_CTR`, `AD_REQUESTS_COVERAGE` → desa el resultat tal com arriba a `/informes/dades/AAAA-MM-DD-adsense-dia.json`.
- Per URL: dimensió `PAGE_URL`; `ESTIMATED_EARNINGS`, `PAGE_VIEWS` → `-adsense-url.json`.
- Per format: dimensió `AD_UNIT_NAME`; les mateixes mètriques (només per a l'informe).

```bash
python3 -I scripts/adsense_trend.py --daily informes/dades/D-adsense-dia.json --pages informes/dades/D-adsense-url.json
```

L'script calcula l'RPM i el CTR de pàgina de cada dia, l'RPM per URL (≥100 pàgines vistes) i l'**alerta de trànsit invàlid**: CTR de pàgina que puja cada dia durant ≥3 dies, +20% o més en total, sense que les pàgines vistes pugin més d'un 30%. És la regla que va sortir del 25-28/11/2026 (2,26% → 3,10% amb trànsit pla). Tests: `python3 -I -m unittest discover -s scripts/tests`.

Si l'MCP `adsense` no respon, digues-ho a l'informe i no estimis l'RPM: sense RPM per URL no es pot saber quins temes fan més diners.

## 3. Validar (porta)

- Cap període d'AdSense abans del 24/11/2026; si el mes en té menys de 28 dies, digues-ho.
- La suma de pàgines vistes d'AdSense i les de GA4 del mateix període han de ser del mateix ordre. Si difereixen més d'un 50%, digues-ho (mira la cobertura de peticions d'anuncis, `AD_REQUESTS_COVERAGE`).
- Si el canal de WhatsApp té 0 sessions, comprova que els enllaços del canal porten l'UTM abans de concloure que el canal no envia trànsit.

## 4. Anàlisi

1. **Perfil**: qui llegeix (lloc, idioma, dispositiu) i a quina hora. Si més del 25% de les sessions tenen el navegador en castellà, recomana prioritzar les versions /es dels hubs.
2. **Fidelització**: el percentatge d'usuaris recurrents i com evoluciona, i quins hubs generen més visites repetides.
3. **WhatsApp**: sessions per campanya (= dia de publicació), la millor hora i el millor format. Trànsit de WhatsApp sense UTM surt com a directe: avisa'n.
4. **Retenció**: les 20 pàgines d'entrada amb més sessions i menys pàgines per sessió, amb 3 enllaços interns concrets per a cadascuna.
5. **RPM**: les URLs i els temes amb l'RPM més alt i més baix. Creua-ho amb l'última auditoria SEO (`/informes/*-auditoria.json`) per trobar temes amb RPM alt i marge per pujar posicions.

## 5. Informe

`/informes/AAAA-MM-lector-ingressos.md`:

```markdown
# Lector i ingressos AAAA-MM
## Resum (5 línies, xifres i Δ mensual)
## Hora d'enviament del WhatsApp per al mes que ve
## 5 accions (ordenades per impacte)
## Alertes (trànsit invàlid, dades que falten)
```

## Polítiques d'AdSense (no negociables)

Els clics accidentals compten com a trànsit invàlid. Si Google desactiva el compte, reté tots els ingressos pendents de pagament.

- No recomanis mai: demanar clics (tampoc pel WhatsApp), anuncis a prop de botons, menús, controls de navegació o reproductors, anuncis que semblin contingut o enllaços, salts de contingut (CLS) al costat d'elements clicables, ni comprar trànsit.
- No toquis ni proposis canviar el codi d'AdSense, el bàner de cookies ni els anuncis de les pàgines del PVPC.
- Les recomanacions es limiten a formats (automàtics, *anchor*, *vignette*, *in-article*), densitat i ubicació que respecti el contingut, i espai reservat per evitar el CLS.
- **Alerta**: si `adsense_trend.py` dona alerta, o si els ingressos estimats queden molt per sobre dels finals, marca-ho com a possible trànsit invàlid i recomana revisar el centre de polítiques d'AdSense i les fonts i països de GA4 d'aquells dies. No és una prova; no ho presentis com a frau.
- Si falta una dada, digues-ho; no l'estimis.
