# Doble revisión del guion

Regla: **no se genera voz, ni visuales, ni render** hasta que las dos revisiones estén documentadas como **APROBADA** en `projects/<id>/reviews.md`.

## Revisión 1 — estructura

- [ ] El hook tiene 20–40 palabras y plantea una contradicción o injusticia.
- [ ] El contexto explica quién es quién, qué está en juego y por qué la protagonista es la oveja negra.
- [ ] El incidente aparece antes del primer minuto.
- [ ] Hay presión familiar y una falsa calma antes del twist.
- [ ] El twist reinterpreta el inicio y se entiende sin explicaciones largas.
- [ ] La protagonista es activa y moralmente limpia.
- [ ] El antagonista recibe una consecuencia concreta.
- [ ] El cierre tiene una frase de dignidad y un CTA.
- [ ] La historia es original; no es una copia de Reddit/TikTok.
- [ ] La duración estimada entra en 6–7 min.

## Revisión 2 — ejecución

- [ ] Nombres, edades, montos y fechas son consistentes.
- [ ] Cada diálogo se atribuye sin ambigüedad.
- [ ] No hay repeticiones innecesarias ni frases meta (“la protagonista”, “el personaje”).
- [ ] La pronunciación es razonable para TTS (nombres, números, siglas).
- [ ] El camino de los objetos clave es claro (quién tiene qué y cuándo).
- [ ] Los markers de `scenes.json` existen textualmente en el guion.
- [ ] Hay 12–18 imágenes planificadas o reutilizables para 6–7 min.
- [ ] El disclosure de ficción/IA está en `story-meta.json`, `publish.json` y end card.
- [ ] La portada no lleva sellos que el usuario no quiera.
- [ ] `node scripts/check-story.mjs --project=<id>` no tiene observaciones abiertas.

## Formato de `reviews.md`

```md
# Revisiones — <título>

## Revisión 1 — estructura
Fecha:
Estado: APROBADA / CON OBSERVACIONES

Hallazgos:
- ...
Cambios aplicados:
- ...

## Revisión 2 — ejecución
Fecha:
Estado: APROBADA / CON OBSERVACIONES

Hallazgos:
- ...
Cambios aplicados:
- ...
```
