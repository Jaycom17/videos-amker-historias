# Video Funny — historias narradas con IA

Estudio de video vertical para historias de familia, herencia y justicia. Convierte un guion en un MP4 **1080×1920 a 30 fps** con voz AI, subtítulos palabra por palabra, visuales cinematográficos, música y SFX.

Estilo visual: **warm editorial** — papel crema, café, terracota y oliva. Títulos en **Fraunces**, subtítulos en **Figtree**. Fotos de stock Pexels con licencia comercial; sin generación AI de imágenes por defecto para mantener el costo bajo.

El primer caso es **“La caja de mi madre”**: 2:47, 12 escenas, voz femenina en español latino, visuales sin cara y portada editorial cálida. El segundo caso, **“El anillo de mi suegra”**, está terminado: 1.300 palabras, 20 escenas, **7:25** reales a `+22%`. El tercero, **“Mi hermano vendió la casa de mi madre”**, está terminado: 1.263 palabras, 17 escenas, **7:30** reales. El cuarto, **“Mi suegra me quitó a mi hija”**, con **voz masculina**, está terminado: 1.249 palabras, 19 escenas, **7:13** reales.

## Estado actual

- [x] Remotion 4 + React 19 + TypeScript.
- [x] Voz Edge TTS con timings por palabra.
- [x] Subtítulos 2–3 palabras por bloque con palabra activa.
- [x] Escenas visuales con Ken Burns, parallax, grade, grano y viñeta.
- [x] Música de suspenso generada + SFX (whoosh, boom, teléfono, papel).
- [x] Storyboard data-driven con anclas por palabra.
- [x] Portada 9:16.
- [x] Export MP4 + SRT/VTT + metadata + caption de TikTok.
- [x] Cuatro casos completos renderizados con estilo warm editorial.
- [x] Portada simplificada: solo “HISTORIA DE FAMILIA” + título.
- [x] Regla de doble revisión del guion documentada en `AGENTS.md` y `docs/revision-guion.md`.
- [x] Segundo guion largo escrito y revisado: “El anillo de mi suegra” (1.300 palabras, 20 escenas).
- [x] Visuales stock del segundo caso descargados y verificados.
- [x] Render/export final del segundo caso: “El anillo de mi suegra”, 7:25, -14 LUFS.
- [x] Render/export final del tercer caso: “Mi hermano vendió la casa de mi madre”, 7:30, -14.1 LUFS.
- [x] Render/export final del cuarto caso: “Mi suegra me quitó a mi hija”, 7:13, voz masculina, -14.3 LUFS.
- [ ] Generador de historias con scorecard.
- [ ] MCP para operar todo sin tocar archivos.
- [ ] Batch de varios videos.
- [ ] Publicación TikTok/YouTube.
- [ ] Adaptador de imágenes AI opcional (OpenAI/Gemini/Flux).

## Inicio rápido

Requisitos:

- Node 22+
- pnpm 10+
- Python 3.10+ con `edge-tts`
- FFmpeg y FFprobe

```bash
pnpm install
python -m pip install edge-tts
pnpm sync                 # copia el proyecto activo a public/
pnpm check
pnpm dev                  # Remotion Studio
pnpm still                # poster de control
pnpm render               # render del proyecto activo
pnpm cover                # portada 9:16
pnpm export               # MP4 normalizado + SRT/VTT + metadata
```

El proyecto activo vive en `projects/active.json`.

## Trabajar en otro computador

El repo incluye código, guiones, visuales, audio y documentación. **No incluye los MP4 finales** (pesan cientos de MB y GitHub limita a 100 MB por archivo); se regeneran con `pnpm render` + `pnpm export`.

```bash
git clone https://github.com/Jaycom17/videos-amker-historias.git
cd videos-amker-historias
pnpm install
python -m pip install edge-tts
pnpm sync
pnpm check
pnpm dev
```

Guía completa, requisitos por sistema, cómo cambiar de proyecto, regenerar voz y troubleshoot: [`docs/setup.md`](docs/setup.md).

Para ElevenLabs (opcional):

```bash
cp .env.example .env
# completar ELEVENLABS_API_KEY y ELEVENLABS_VOICE_ID
```

Edge TTS es gratis y es el proveedor por defecto.

## Estructura

```text
apps/studio/                 Remotion
  src/StoryVideo.tsx         composición principal
  src/Cover.tsx              portada 9:16
  src/Avatar.tsx             avatar HF
  src/components/            captions, escenas, grano, end card
  src/story/                 carga de storyboard y voz
  public/fonts/              Fraunces + Figtree
  public/audio/              música y SFX
  public/storyboard/         copia generada del proyecto activo
  public/assets/<id>/        visuales copiados desde el proyecto
packages/schema/             Zod + tipos compartidos
projects/<id>/
  script.txt                 guion narrado
  story-meta.json            título, voz, estilo, CTA, hashtags
  scenes.json                beats + marcador de texto + visual
  storyboard.json            generado por plan-story.mjs
  reviews.md                 doble revisión obligatoria
  visuals/                   imágenes + manifest de licencias
  audio/                     voz, timings y envelope
  publish.json               metadata de publicación
brand/                       avatar, handle, bio y kit de TikTok
docs/                        análisis, plantilla, setup y revisión
scripts/
  tts.mjs                    Edge/ElevenLabs + cache
  generate-voice.py          Edge TTS
  analyze-audio.mjs          envelope + páginas de subtítulos
  plan-story.mjs             marcadores → fromWord
  sync-project.mjs           proyecto → public + anclas
  render-project.mjs         render del proyecto activo
  render-cover.mjs           portada
  render-avatar.mjs          avatar 1080×1080
  export-package.mjs         MP4 normalizado + SRT/VTT + metadata
  download-stock.mjs         descarga de Pexels (herencia)
  build-casa-visuals.mjs     visuales de “La casa”
  build-hija-visuals.mjs     visuales de “Mi hija”
  fetch-visuals.mjs          generación AI (opcional)
```

## Crear una historia nueva

1. Copiá `projects/anillo/` a `projects/<nuevo>/` (es el proyecto largo de referencia, con `reviews.md`).
2. Escribí `script.txt`: **1.300–1.400 palabras para 6:30–7:30 min** a `+22%`, o 500–700 para 3 min. La duración real depende de la puntuación y los diálogos: medila siempre después de generar la voz.
3. **Revisión 1 (estructura) y Revisión 2 (ejecución)** en `projects/<nuevo>/reviews.md`. No sigas hasta que ambas digan **APROBADA**. Ver `docs/revision-guion.md`.
4. Editá `story-meta.json`: título, voz, rate, música, estilo, CTA, hashtags y disclosure.
5. Editá `scenes.json`: cada escena tiene un `marker` que debe existir textualmente en el guion, un `visual.src` y un `motion`.
6. Poné las imágenes stock en `projects/<nuevo>/visuals/` y actualizá el manifest de licencias.
7. Generá la voz:

```bash
node scripts/tts.mjs \
  --text-file=projects/<nuevo>/script.txt \
  --out-dir=projects/<nuevo>/audio \
  --project=<nuevo> \
  --voice=es-MX-DaliaNeural \
  --rate=+22%
```

8. Analizá el audio:

```bash
node scripts/analyze-audio.mjs --dir=projects/<nuevo>/audio
```

9. Compilá los marcadores:

```bash
node scripts/plan-story.mjs --project=<nuevo>
node scripts/sync-project.mjs --project=<nuevo>
```

10. Revisá un frame:

```bash
node scripts/preview-still.mjs --frame=300
```

11. Renderizá, generá portada y exportá:

```bash
node scripts/render-project.mjs
node scripts/render-cover.mjs
node scripts/export-package.mjs
```

## Voces

Edge TTS:

- Femenina: `es-MX-DaliaNeural` (recomendada), `es-US-PalomaNeural`.
- Masculina: `es-MX-JorgeNeural`, `es-US-AlonsoNeural`.
- Rate: `+18%` a `+25%` para el ritmo de storytime (≈190–200 palabras por minuto).
- Pitch: `+0Hz` o `-2Hz` para calidez.

Edge es gratis pero no oficial. Para monetizar, migrar a Azure Speech o ElevenLabs con licencia comercial. El wrapper ya soporta ElevenLabs con `ELEVENLABS_API_KEY`.

## Visuales

- Estilo: **warm editorial** — papel crema, café, terracota, oliva, luz cálida, grano, viñeta.
- Tipografía: Fraunces para títulos/portada; Figtree para subtítulos.
- Composiciones sin cara: manos, cartas, llaves, casas, pasillos, ventanas, objetos.
- 12–18 imágenes por video de 6–7 min; 8–12 para 3 min.
- Movimiento lento: `push`, `pull`, `pan-left`, `pan-right`.
- Stock actual: **Pexels License** (uso comercial gratis). Ver `projects/herencia/visuals/manifest.json`.
- **No se usa generación AI de imágenes por defecto** para mantener el costo bajo. El adaptador `scripts/fetch-visuals.mjs` queda opcional si alguna vez hay crédito.

## Formato narrativo

Ver [`docs/plantilla-historia.md`](docs/plantilla-historia.md). La estructura es:

1. Hook de contradicción (0–8 s).
2. Contexto y apuesta (8–30 s).
3. Incidente / injusticia (30–60 s).
4. Presión familiar (1–2 min).
5. Falsa calma (2–3 min).
6. Confrontación con evidencia (3–4 min).
7. Twist (70–85 %).
8. Justicia poética (85–95 %).
9. Cierre moral + CTA.

## Reglas de contenido

- Etiquetar como ficción/dramatización y disclosure de IA.
- No copiar guiones de Reddit/TikTok ni historias de terceros.
- No usar música, voces o clips sin licencia.
- No publicar “historias reales” si son ficción.
- Guardar la licencia de cada visual en el manifest.

## Limitaciones del MVP

- El repo no versiona los MP4 finales: se regeneran con `pnpm render` + `pnpm export`.
- El render completo tarda varios minutos en local; el preview de 10 s tarda ~1 min.
- La música y los SFX son presets; falta biblioteca por mood.
- Sin MCP, batch, publicación automática ni analytics todavía.
- Edge TTS es gratis pero no tiene licencia oficial para monetización; para escalar, migrar a Azure/ElevenLabs.

## Próximos pasos

1. Crear la cuenta de TikTok y publicar los cuatro videos ya producidos.
2. Armar una biblioteca stock reutilizable por motivo (anillo, cena, bolso, teléfono, oficina, pasillo, cocina) para hacer muchos videos sin buscar de cero.
3. Batch de 3–5 historias y reciclado de ganadores.
4. MCP con tools de proyecto, voz, visuals, render y export.
5. Publicación TikTok/YouTube con approvalToken.
6. Analytics loop (retención 3 s, completion, saves, shares).
7. Adaptador AI de imágenes **opcional**, solo si el costo deja de ser un problema.
