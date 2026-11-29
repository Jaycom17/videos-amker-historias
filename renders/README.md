# Entregables

Cada proyecto deja en `renders/<id>/`:

| Archivo | Qué es | ¿Se versiona? |
|---|---|---|
| `<id>.mp4` | video final 1080×1920, H.264/AAC, ≈ -14 LUFS | No (pesa 90–260 MB) |
| `cover-9x16.png` | portada 1080×1920 | Sí |
| `poster.png` | frame de control | Sí |
| `<id>.srt` / `<id>.vtt` | subtítulos | Sí |
| `metadata.json` | duración, loudness, resolución, título | Sí |
| `tiktok.md` | caption, hashtags y checklist de publicación | Sí |
| `preview.mp4` | preview corto | No |
| `check-*.jpg` | frames de revisión | No |

GitHub rechaza archivos de más de 100 MB, por eso los MP4 no están en el repo. Se regeneran en el computador nuevo:

```bash
node scripts/sync-project.mjs --project=<id>
pnpm render
pnpm cover
pnpm export
```

`pnpm export` normaliza el audio y copia el MP4 final a `renders/<id>/<id>.mp4`.

Si necesitás mover el video sin re-renderizar, usá un release de GitHub, Drive o un disco externo. No lo agregues con `git add -f`.
