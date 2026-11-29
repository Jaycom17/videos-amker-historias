# AGENTS — video-funny

## Reglas de producción

- **Formato por defecto: historia larga de 6:30–7:30 min** (1.250–1.400 palabras a `+22%`). Solo hacer 2–3 min si el usuario lo pide explícitamente.
- **Revisar el guion DOS veces antes de generar voz, visuales o renderizar.**
  - **Revisión 1 — estructura:** hook, contexto, incidente, presión, falsa calma, confrontación, twist, justicia, cierre; originalidad; longitud; español latino neutro; arco emocional.
  - **Revisión 2 — ejecución:** números, nombres, fechas, diálogos, pronunciación, continuidad, repeticiones, markers de escenas, disclosure, viabilidad visual.
  - Documentar ambas en `projects/<id>/reviews.md` con fecha y estado **APROBADA**.
  - **No continuar** si queda una observación abierta.
- **Estilo visual: cálido/editorial.** Nada del look frío azul de `video-maker`.
  - Paleta: papel crema, café profundo, terracota, dorado suave, oliva.
  - Títulos y portada: **Fraunces** (serif cálida).
  - Subtítulos: **Figtree** (sans humanista, bold).
  - Fotos: **stock Pexels** con licencia comercial. Evitar caras identificables, fotos dentro de fotos y marcas visibles.
  - **No usar generación AI de imágenes por defecto** (costo). El adaptador queda opcional.
- **Voz:** Edge TTS por defecto. Femenina/masculina según el POV. Rate `+22%` (≈190 wpm). Para monetización, migrar a Azure/ElevenLabs.
- **Contenido:** ficción original, etiquetada como ficción y con disclosure de IA. No copiar Reddit/TikTok ni guiones de terceros.
- **Licencias:** mantener `projects/<id>/visuals/manifest.json` y `LICENSES.md` actualizados.
- **Antes de publicar:** `pnpm check`, `node scripts/check-story.mjs`, preview revisado y aprobación humana.

## Comandos

```bash
pnpm install
pnpm dev
pnpm sync
pnpm still
pnpm render
pnpm cover
pnpm export
pnpm check
pnpm check:story
```

## Flujo

```text
idea → script.txt → revisión 1 → correcciones → revisión 2
→ story-meta.json + scenes.json + visuales stock
→ tts → analyze → plan-story → sync → still/preview
→ render → cover → export → aprobación → publicar
```

## Documentación

- `README.md`
- `docs/analisis-canal-referencia.md`
- `docs/plantilla-historia.md`
- `docs/prompt-generador.md`
- `docs/revision-guion.md`
- `LICENSES.md`
