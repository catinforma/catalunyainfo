---
name: growth-snapshot
description: "Consulta ràpida del trànsit de CatalunyaInfo, avui o en un període. Dona xifres GA4 i GSC, URL i consultes. Per a una auditoria o cartera completa usa auditing-catalunyainfo-seo."
---

# Foto de trànsit

Reutilitza el lot datat a `informes/dades/` i el JSON de creixement si cobreixen la pregunta. Si no, des de l’arrel del projecte comprova els modes de `scripts/snapshot.py` amb el Python de Google ja configurat, habitualment `~/.local/share/pipx/venvs/mcp-search-console/bin/python`. Tria només l’ordre necessària.

| Mode després de `scripts/snapshot.py` | Resposta |
|---|---|
| `daily 14` | Dies de cerca i Analytics, últim dia útil de cada font |
| `families 7` o `pages 7 30` | Famílies o pàgines i CTR |
| `page <fragment> 14` | Evolució d’una ruta i consultes |
| `rising 3 30` | Senyal curt de 3 dies, diferent del 7 contra 7 del radar |
| `gaps 14 40` o `ctr 14 300` | Consultes pròximes o primer filtre de CTR |
| `audience 28` o `channel 28` | Perfil i canal |

Confirma les dimensions abans d’etiquetar la mètrica. Distingir sessions totals GA4, Organic Search, google / organic i clics GSC web. El mode històric `pace` tenia un objectiu d’impressions caducat. Per als 10.000, usa sessions de tots els canals, mediana de 28 dies i dies ≥10.000. Si només hi ha clics, indica «sessions ND». Mantén separats el Pacífic de GSC i Madrid de GA4. Calcula CTR amb suma de clics dividida per suma d’impressions de la mateixa agregació.

Retorna dada, període complet, comparació i una acció justificada. Si falta el client local fes una consulta agregada de lectura als connectors existents o demana l’export mínim. No imprimeixis credencials ni JSON massiu.
