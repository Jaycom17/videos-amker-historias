# Trabajar en otro computador

Guía para clonar el repo y producir videos desde cero.

## Requisitos

- **Node 22+**
- **pnpm 10+**
- **Python 3.10+**
- **FFmpeg y FFprobe** en el `PATH`
- **Edge TTS** instalado con pip
- Opcional: GPU para renders más rápidos
- Opcional: `ELEVENLABS_API_KEY` si querés mejor calidad de voz

### Windows

```powershell
winget install OpenJS.NodeJS.LTS
npm install -g pnpm
winget install Gyan.FFmpeg
python -m pip install edge-tts
```

### macOS

```bash
brew install node pnpm ffmpeg python
python3 -m pip install edge-tts
```

### Linux

```bash
# Debian/Ubuntu
sudo apt update
sudo apt install -y ffmpeg python3 python3-pip
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo corepack enable
corepack prepare pnpm@10 --activate
python3 -m pip install --user edge-tts
```

En Fedora/Arch, instalá `nodejs`, `pnpm`, `ffmpeg` y `python-pip` con el gestor de paquetes de tu distro.

## Clonar e instalar

```bash
git clone https://github.com/Jaycom17/videos-amker-historias.git
cd videos-amker-historias
pnpm install
python -m pip install edge-tts

# Opcional
cp .env.example .env
```

`pnpm install` compila `@vf/schema` automáticamente. Si falla:

```bash
pnpm schema:build
```

## Verificar

```bash
node -v          # v22+
pnpm -v          # 10+
python --version
ffmpeg -version
ffprobe -version
python -m edge_tts --list-voices | findstr es-MX   # Windows
python -m edge_tts --list-voices | grep es-MX      # macOS/Linux
pnpm check
```

## Ver un proyecto

Antes de abrir Studio, sincronizá el proyecto activo (copia storyboard, audio y visuales a `apps/studio/public/`):

```bash
pnpm sync
pnpm dev
```

Remotion Studio abre la composición `StoryVideo` con el proyecto activo en `projects/active.json`.

## Renderizar el proyecto activo

```bash
pnpm still                 # frame de control en renders/<id>/poster.png
pnpm render                # MP4 en apps/studio/out/<id>.mp4
pnpm cover                 # portada en renders/<id>/cover-9x16.png
pnpm export                # normaliza audio + SRT/VTT/metadata/tiktok.md
```

`pnpm export` copia el MP4 final a `renders/<id>/<id>.mp4`.

## Cambiar de proyecto

Editá `projects/active.json`:

```json
{
  "project": "casa"
}
```

Después:

```bash
node scripts/sync-project.mjs --project=casa
pnpm still
```

O directamente:

```bash
node scripts/sync-project.mjs --project=anillo
```

## Regenerar voz y subtítulos

Si cambiás el guion, la voz o el rate:

```bash
node scripts/tts.mjs \
  --text-file=projects/<id>/script.txt \
  --out-dir=projects/<id>/audio \
  --project=<id> \
  --voice=es-MX-DaliaNeural \
  --rate=+22%

node scripts/analyze-audio.mjs --dir=projects/<id>/audio
node scripts/plan-story.mjs --project=<id>
node scripts/sync-project.mjs --project=<id>
```

Voz masculina:

```bash
node scripts/tts.mjs ... --voice=es-MX-JorgeNeural
```

El cache de TTS no se sube al repo; se regenera solo.

## Crear una historia nueva

1. Copiá `projects/anillo/` a `projects/<nuevo>/` (proyecto largo de referencia, con `reviews.md`).
2. Escribí `script.txt` (1.250–1.400 palabras para 6:30–7:30).
3. Hacé las **dos revisiones** en `reviews.md`. No sigas hasta que ambas digan APROBADA. Ver `docs/revision-guion.md`.
4. Editá `story-meta.json` (título, voz, rate, estilo, CTA, hashtags, disclosure).
5. Editá `scenes.json`: cada `marker` debe existir textualmente en el guion. Usá `transition: "cut"` para evitar dobles exposiciones.
6. Agregá las imágenes stock en `projects/<nuevo>/visuals/` y actualizá `manifest.json`.
7. Validá:

```bash
node scripts/check-story.mjs --project=<nuevo>
```

8. Generá voz, analizá, compilá y sincronizá:

```bash
node scripts/tts.mjs --text-file=projects/<nuevo>/script.txt --out-dir=projects/<nuevo>/audio --project=<nuevo> --voice=es-MX-DaliaNeural --rate=+22%
node scripts/analyze-audio.mjs --dir=projects/<nuevo>/audio
node scripts/plan-story.mjs --project=<nuevo>
node scripts/sync-project.mjs --project=<nuevo>
```

9. Revisá un frame:

```bash
pnpm still -- --frame=300
```

10. Renderizá, generá portada y exportá:

```bash
pnpm render
pnpm cover
pnpm export
```

## Estructura

```text
apps/studio/                 Remotion
  src/StoryVideo.tsx         composición principal
  src/Cover.tsx              portada 9:16
  src/Avatar.tsx             avatar HF
  src/components/            captions, escenas, grano, end card
  public/fonts/              Fraunces + Figtree
  public/audio/              música y SFX
packages/schema/             Zod + tipos
projects/<id>/
  script.txt
  story-meta.json
  scenes.json
  storyboard.json            generado por plan-story
  reviews.md                 doble revisión
  visuals/                   imágenes + manifest
  audio/                     voz, timings, envelope
  publish.json
brand/                       kit de marca y cuenta TikTok
docs/                        análisis, plantilla, setup, revisiones
scripts/                     TTS, audio, plan, sync, render, cover, export
renders/<id>/                entregables (MP4 no versionado)
```

## Qué se sube y qué no

**Se sube:**

- Código, scripts, documentación.
- Guiones, story-meta, scenes, storyboard, reviews.
- Visuales stock y `manifest.json`.
- Audio de voz (`voice.mp3`, `voice.json`, `voice-data.json`).
- Portadas, posters, SRT/VTT, metadata y `tiktok.md` de cada video.

**No se sube:**

- `node_modules/`, `dist/`, `out/`.
- `apps/studio/public/storyboard/active.json`, `public/assets/*/`, `public/audio/*/` (copias generadas por `sync`).
- `projects/*/audio/cache/` y `projects/*/versions/`.
- MP4 de `renders/` (pesan cientos de MB; GitHub tiene límite de 100 MB por archivo).
- `check-*.jpg`, previews, `.env`, credenciales.

Los MP4 se regeneran con `pnpm render` + `pnpm export`.

## Si algo falla

### `pnpm install` no compila `@vf/schema`

```bash
pnpm schema:build
```

### Remotion no encuentra Chrome

La primera vez descarga Chrome Headless Shell. Permití la descarga y volvé a intentar.

### FFmpeg no encontrado

Instalalo y reiniciá la terminal. Verificá `ffmpeg -version` y `ffprobe -version`.

### Edge TTS falla

```bash
python -m pip install -U edge-tts
python -m edge_tts --list-voices | findstr es-MX
```

Si la red lo bloquea, configurá ElevenLabs en `.env` y usá `--provider=elevenlabs`.

### El render se ve lento

- Usá `pnpm still` para revisar frames antes del render completo.
- `pnpm render` usa `--concurrency=2` y `--gl=angle`.
- En macOS/Linux sin GPU, probá `--gl=swangle` editando `scripts/render-project.mjs`.

### El video tiene doble exposición

Cambiá las escenas a `transition: "cut"` y volvé a compilar con `plan-story` + `sync`.

## Reglas de contenido

- Ficción original, etiquetada como ficción.
- Disclosure de IA en `story-meta.json`, `publish.json` y end card.
- No copiar Reddit/TikTok ni guiones de terceros.
- Visuales Pexels con licencia comercial; mantener `visuals/manifest.json` y `LICENSES.md`.
- No comprar seguidores ni repostear.
- Para monetizar, migrar la voz a Azure/ElevenLabs con licencia comercial.

## Estado actual

| Proyecto | Título | Duración | Voz |
|---|---|---:|---|
| `herencia` | La caja de mi madre | 2:47 | Dalia |
| `anillo` | El anillo de mi suegra | 7:25 | Dalia |
| `casa` | Mi hermano vendió la casa de mi madre | 7:30 | Dalia |
| `hija` | Mi suegra me quitó a mi hija | 7:13 | Jorge |

## Documentación

- `README.md`
- `AGENTS.md`
- `docs/revision-guion.md`
- `docs/plantilla-historia.md`
- `docs/prompt-generador.md`
- `docs/analisis-canal-referencia.md`
- `brand/README.md`
- `LICENSES.md`
