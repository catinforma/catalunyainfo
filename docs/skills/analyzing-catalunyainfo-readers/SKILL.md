---
name: analyzing-catalunyainfo-readers
description: Informe mensual de catalunyainfo.com sobre el perfil del lector (GA4), el rendiment del canal de WhatsApp per UTM, les pàgines per sessió i l'RPM d'AdSense per URL, amb recomanacions que compleixen les polítiques d'AdSense. S'usa el primer dilluns de cada mes, o quan es pregunta per l'audiència, el WhatsApp, els ingressos, l'RPM o els anuncis.
---

# Lector i ingressos — informe mensual

Ingressos = visites × pàgines per visita × RPM. Aquest informe mesura els dos últims factors i el canal de WhatsApp. L'objectiu és l'RPM, no el CTR dels anuncis.

```
- [ ] 1. Exportar GA4 (30 dies i els 30 anteriors)
- [ ] 2. Exportar AdSense per URL
- [ ] 3. Calcular amb codi (no a ull)
- [ ] 4. Escriure l'informe amb 5 accions
```

## 1. GA4

Desa a `/informes/dades/` (un CSV per consulta):

- Usuaris nous i recurrents per `sessionDefaultChannelGroup`
- Sessions per país, ciutat, idioma i dispositiu
- Sessions per hora i dia de la setmana
- Pàgines d'entrada amb sessions, pàgines per sessió i temps d'interacció
- Sessions amb `sessionSource = whatsapp`, per `sessionCampaignName`

## 2. AdSense

Amb l'MCP d'AdSense (només lectura), fes un informe per `PAGE_URL` amb `ESTIMATED_EARNINGS`, `PAGE_VIEWS` i `PAGE_VIEWS_RPM`, i un altre per format d'anunci. Si no hi ha MCP d'AdSense, digues-ho a l'informe i recomana connectar-lo: sense RPM per URL no es pot saber quins temes fan més diners.

## 3. Anàlisi

1. **Perfil**: qui llegeix (lloc, idioma, dispositiu) i a quina hora. Si més del 25% de les sessions tenen el navegador en castellà, recomana prioritzar les versions /es dels hubs.
2. **Fidelització**: el percentatge d'usuaris recurrents i com evoluciona, i quins hubs generen més visites repetides.
3. **WhatsApp**: sessions per enviament, la millor hora i el millor format. Si hi ha tràfic de WhatsApp sense UTM (apareix com a directe), avisa'n.
4. **Retenció**: les 20 pàgines d'entrada amb més sessions i menys pàgines per sessió, amb 3 enllaços interns concrets per a cadascuna.
5. **RPM**: les URLs i els temes amb l'RPM més alt i més baix. Creua-ho amb l'última auditoria SEO (`/informes/*-auditoria.json`) per trobar temes amb RPM alt i marge per pujar posicions.

## 4. Informe

`/informes/AAAA-MM-lector-ingressos.md`:

```markdown
# Lector i ingressos AAAA-MM
## Resum (5 línies, xifres i Δ mensual)
## Hora d'enviament del WhatsApp per al mes que ve
## 5 accions (ordenades per impacte)
## Alertes
```

## Polítiques d'AdSense (no negociables)

Els clics accidentals compten com a trànsit invàlid. Si Google desactiva el compte, reté tots els ingressos pendents de pagament.

- No recomanis mai: demanar clics (tampoc pel WhatsApp), anuncis a prop de botons, menús, controls de navegació o reproductors, anuncis que semblin contingut o enllaços, salts de contingut (CLS) al costat d'elements clicables, ni comprar trànsit.
- Les recomanacions es limiten a formats (automàtics, *anchor*, *vignette*, *in-article*), densitat i ubicació que respecti el contingut, i espai reservat per evitar el CLS.
- **Alerta**: si el CTR dels anuncis puja de cop sense que pugi el trànsit, o si l'informe mostra ingressos estimats molt per sobre dels finals, marca-ho com a possible trànsit invàlid i recomana revisar-ho.
