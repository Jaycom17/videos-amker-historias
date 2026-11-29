import argparse
import asyncio
import json
import re
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent

TEXT = (
    "¡Hola! Soy Jay. Puedo hablar, cambiar de outfit y grabar "
    "tus videos verticales. ¿Arrancamos?"
)
VOICE = "es-MX-DaliaNeural"
RATE = "+8%"
PITCH = "+0Hz"


def active_project() -> str:
    try:
        payload = json.loads((ROOT / "projects" / "active.json").read_text(encoding="utf-8"))
        return str(payload.get("project") or "herencia")
    except Exception:
        return "herencia"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate the avatar voice and subtitles.")
    parser.add_argument("--text", default=None)
    parser.add_argument("--text-file", default=None)
    parser.add_argument("--out-dir", default=None)
    parser.add_argument("--voice", default=VOICE)
    parser.add_argument("--rate", default=RATE)
    parser.add_argument("--pitch", default=PITCH)
    return parser.parse_args()


def attach_punctuation(words: list[dict], text: str) -> list[dict]:
    tokens = re.findall(
        r"[¡¿]?[\wÁÉÍÓÚÜÑáéíóúüñ]+[.,!?;:]*", text
    )

    def normalize(value: str) -> str:
        return re.sub(r"^[¡¿]+|[.,!?;:]+$", "", value).lower()

    buckets: dict[str, list[str]] = {}
    for token in tokens:
        buckets.setdefault(normalize(token), []).append(token)

    result: list[dict] = []
    for word in words:
        options = buckets.get(normalize(word["text"]), [])
        display = options.pop(0) if options else word["text"]
        result.append({**word, "text": display})
    return result


async def main() -> None:
    args = parse_args()
    if args.text_file:
        text = Path(args.text_file).read_text(encoding="utf-8").strip()
    else:
        text = (args.text or TEXT).strip()
    if not text:
        raise SystemExit("El texto de la voz está vacío.")

    if args.out_dir:
        out_dir = Path(args.out_dir)
        if not out_dir.is_absolute():
            out_dir = ROOT / out_dir
    else:
        out_dir = ROOT / "apps" / "studio" / "public" / "audio" / active_project()
    out_dir.mkdir(parents=True, exist_ok=True)

    voice = args.voice
    rate = args.rate
    pitch = args.pitch

    mp3_path = out_dir / "voice.mp3"
    words: list[dict] = []

    communicate = edge_tts.Communicate(
        text, voice, rate=rate, pitch=pitch, boundary="WordBoundary"
    )
    with open(mp3_path, "wb") as audio_file:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_file.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append(
                    {
                        "text": chunk["text"],
                        "startMs": round(chunk["offset"] / 10_000, 1),
                        "endMs": round(
                            (chunk["offset"] + chunk["duration"]) / 10_000, 1
                        ),
                    }
                )

    duration_ms = 0
    words = attach_punctuation(words, text)
    try:
        probe = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=nw=1:nk=1",
                str(mp3_path),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        duration_ms = int(float(probe.stdout.strip()) * 1000)
    except Exception:
        if words:
            duration_ms = int(words[-1]["endMs"] + 450)

    payload = {
        "text": text,
        "provider": "edge",
        "voice": voice,
        "rate": rate,
        "pitch": pitch,
        "durationMs": duration_ms,
        "words": words,
    }

    json_path = out_dir / "voice.json"
    json_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"audio: {mp3_path}")
    print(f"data:  {json_path}")
    print(f"duration: {duration_ms} ms")
    print(f"words: {len(words)}")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        sys.exit(130)
