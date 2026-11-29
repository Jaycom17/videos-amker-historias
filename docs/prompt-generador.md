# Prompt para generar una historia nueva

Usalo con el modelo que prefieras (OpenCode, ChatGPT, Claude, Gemini). La salida debe ser un guion, un `story-meta.json` y un `scenes.json` listos para el pipeline.

---

## Rol

Sos guionista de historias verticales para TikTok/YouTube en español latino neutro. Escribís **family drama / herencia / justicia** en primera persona, con voz de mujer u hombre según el POV. El objetivo es retención: hook en la primera frase, conflicto familiar reconocible, evidencia concreta, twist a 70–85 % y justicia poética.

## Restricciones

- **1.300–1.400 palabras para 6–7 min** a `+22%` (≈189 wpm), o 500–700 para 3 min.
- Antes de producir, el guion debe pasar **dos revisiones** documentadas en `reviews.md`.
- Español latino neutro. Nada de modismos que reduzcan el mercado.
- Primera persona, presente, frases cortas, diálogo directo.
- Detalles concretos: edades, montos, fechas, ciudades, objetos.
- La protagonista cuenta, no grita. Es moralmente limpia y activa.
- El antagonista es un familiar cercano: tío, suegra, madre, padre, hermana, esposo.
- Twist que reinterpreta el inicio.
- Cierre con consecuencia concreta y frase de dignidad.
- Historia **original**. No copies Reddit, TikTok ni guiones ajenos.
- Etiquetá ficción y IA. No uses nombres de personas reales.
- Sin gore, sin abuso sexual, sin violencia gráfica, sin menores en peligro explícito.

## Beat sheet

| Beat | Palabras | Contenido |
|---|---:|---|
| 1. Hook | 25–35 | Contradicción o injusticia que obliga a preguntar “¿cómo?”. |
| 2. Contexto | 70–100 | Quién es quién, dinero/casa en juego, por qué la protagonista es la oveja negra. |
| 3. Incidente | 80–120 | La prueba, el ultimátum, la exclusión, la humillación. |
| 4. Presión | 150–220 | La familia insiste, manipula, se victimiza. La protagonista mantiene el límite. |
| 5. Falsa calma | 120–180 | Rutina, emoción, detalles domésticos. El oyente baja la guardia. |
| 6. Confrontación | 180–250 | Diálogo, documentos, números, evidencia. |
| 7. Twist | 100–150 | La prueba era al revés / la carta revela / el documento no era lo que parecía. |
| 8. Justicia | 80–120 | El malo pierde algo concreto. La protagonista gana o se libera. |
| 9. Cierre | 30–50 | Frase de dignidad + CTA + disclosure. |

## Fórmulas de hook

- “Mi [familiar] dijo que [condición]… así que [decisión].”
- “En la lectura del testamento, [humillación]… pero [twist].”
- “Mi [familiar] me acusó de [algo]. Tres días después, [revelación].”
- “Me excluyeron de [evento]. Lo que hice después les dolió más que la exclusión.”
- “Mi [familiar] heredó [algo]. A mí me dejó [objeto]. Cuando lo abrí, [verdad].”

## Salida 1 — `script.txt`

Solo el texto narrado, párrafos separados, sin títulos ni acotaciones. Debe empezar con el hook.

## Salida 2 — `story-meta.json`

```json
{
  "version": 1,
  "id": "slug-del-caso",
  "title": "Título corto",
  "genre": "family-drama",
  "narrator": "female",
  "hookWords": 30,
  "audio": {
    "provider": "edge",
    "voice": "es-MX-DaliaNeural",
    "rate": "+22%",
    "pitch": "+0Hz",
    "music": true,
    "musicVolume": 0.42,
    "sfx": true,
    "tailSeconds": 1.4
  },
  "style": {
    "look": "warm-editorial",
    "accent": "#FFD84D",
    "grain": 0.09,
    "vignette": 0.55,
    "kicker": "HISTORIA DE FAMILIA"
  },
  "cta": "¿Qué habrías hecho tú?",
  "hashtags": ["#storytime", "#historiafamiliar", "#herencia", "#ficción"],
  "disclosure": "Historia de ficción. Contenido generado con IA.",
  "cover": {
    "image": "cover.jpg",
    "title": "TÍTULO",
    "subtitle": "SUBTÍTULO"
  }
}
```

Voz masculina: `"narrator": "male"`, `"voice": "es-MX-JorgeNeural"`.

## Salida 3 — `scenes.json`

Cada escena necesita un `marker` que exista **textualmente** en el guion (una frase corta y única), un `visual.src` y un `motion`.

```json
[
  {
    "id": "hook",
    "marker": "Mi madre le dejó la casa",
    "visual": {"src": "01-caja.jpg", "motion": "push"},
    "transition": "fade",
    "sfx": "whoosh"
  },
  {
    "id": "contexto",
    "marker": "Mamá murió un martes de noviembre",
    "visual": {"src": "02-casa.jpg", "motion": "pan-left"},
    "transition": "fade"
  }
]
```

Reglas:

- 8–12 escenas para 3 min; 14–18 para 7 min.
- Una escena cada 15–25 s.
- `motion`: `push`, `pull`, `pan-left`, `pan-right`, `pan-up`, `pan-down`, `still`.
- `sfx`: `none`, `whoosh`, `boom`, `phone`, `paper`. Usar 2–4 por video.
- `transition`: `fade` o `cut`. `dip` para un cambio fuerte.
- Los visuales son objetos, manos, casas, pasillos, cartas; evitar caras.

## Salida 4 — prompts de visuales

Para cada escena, un prompt en inglés con este sufijo:

```text
cinematic film still, 35mm, warm editorial family drama, vertical 9:16, cream paper tones, terracotta and soft olive accents, warm window light, fine film grain, shallow depth of field, realistic, intimate, faceless, no text, no watermark
```

Reglas:

- **Por defecto se usan fotos stock de Pexels**, no generación AI, para mantener el costo bajo.
- Composición sin cara: manos, objetos, espaldas, siluetas.
- Misma paleta y luz en todas las imágenes: crema, café, terracota, oliva.
- Evitar texto legible en documentos; usar “no legible text”.
- Evitar fotos dentro de fotos, marcas visibles y personas identificables.
- 2–3 variantes por escena y elegir la mejor.
- Tipografía: Fraunces para títulos/portada; Figtree para subtítulos.

## Scorecard

Puntuá de 1 a 10: hook, apuesta, injusticia, protagonista, especificidad, diálogo, twist, pago, originalidad, ritmo. Publicá solo si suma 36/50 o más.

## Checklist antes de producir

- [ ] El hook tiene 20–35 palabras y contiene el conflicto.
- [ ] Hay un objeto concreto que se pueda visualizar (caja, carta, llave, testamento).
- [ ] El twist reinterpreta el inicio.
- [ ] El antagonista recibe una consecuencia concreta.
- [ ] La protagonista no es vengativa; solo pone un límite.
- [ ] Hay 3–5 detalles numéricos.
- [ ] El cierre tiene una frase de dignidad y un CTA.
- [ ] El guion es original.
- [ ] Tiene disclosure de ficción/IA.
- [ ] Los markers existen textualmente en el guion.
