#!/usr/bin/env python3
"""Generate per-slide Thai narration with ElevenLabs, plus a small video clip
per slide that can be dropped into Canva (Canva plays per-slide audio only as
a video element).

Usage:
  python3 generate.py --dry-run                  # list clips + character count
  python3 generate.py --voice VOICE_ID           # all pages in scripts.json
  python3 generate.py --voice VOICE_ID --pages 1 5 6
  python3 generate.py --list-voices              # pick a female voice

Auth: in the cloud session the proxy adds the xi-api-key header for
api.elevenlabs.io. Locally, set ELEVENLABS_API_KEY instead.
"""
import argparse
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
API = "https://api.elevenlabs.io/v1"


def request(path, body=None):
    headers = {"Accept": "application/json"}
    if os.environ.get("ELEVENLABS_API_KEY"):
        headers["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
        headers["Accept"] = "audio/mpeg"
    req = urllib.request.Request(API + path, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read().decode(errors='replace')}")


def badge_video(mp3, mp4):
    """Emerald square with a live waveform, sized to the narration."""
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "lavfi", "-i", "color=c=0x0B6B53:s=360x360:r=30",
        "-i", str(mp3),
        "-filter_complex",
        "[1:a]showwaves=s=300x140:mode=cline:colors=0xE3F4EC[w];"
        "[0:v][w]overlay=30:110:shortest=1[v]",
        "-map", "[v]", "-map", "1:a",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
        "-shortest", str(mp4),
    ], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", help="ElevenLabs voice_id (female, Thai-capable)")
    ap.add_argument("--model", default="eleven_v3",
                    help="eleven_v3 supports Thai; multilingual_v2 does not")
    ap.add_argument("--pages", type=int, nargs="*")
    ap.add_argument("--out", default=str(HERE / "out"))
    ap.add_argument("--no-video", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--list-voices", action="store_true")
    a = ap.parse_args()

    if a.list_voices:
        for v in json.loads(request("/voices"))["voices"]:
            labels = v.get("labels") or {}
            print(f"{v['voice_id']}  {v['name']:<28} {labels.get('gender', '')}"
                  f"  {labels.get('accent', '')}")
        return

    scripts = json.loads((HERE / "scripts.json").read_text(encoding="utf-8"))
    if a.pages:
        scripts = [s for s in scripts if s["page"] in a.pages]

    total = sum(len(s["text"]) for s in scripts)
    print(f"{len(scripts)} clips, {total} characters")
    if a.dry_run:
        for s in scripts:
            print(f"  p{s['page']:02d}  {len(s['text']):4d}  {s['title']}")
        return
    if not a.voice:
        sys.exit("--voice is required (see --list-voices)")

    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for s in scripts:
        mp3 = out / f"p{s['page']:02d}.mp3"
        audio = request(
            f"/text-to-speech/{a.voice}?output_format=mp3_44100_128",
            {
                "text": s["text"],
                "model_id": a.model,
                "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
            },
        )
        mp3.write_bytes(audio)
        if not a.no_video:
            badge_video(mp3, mp3.with_suffix(".mp4"))
        print(f"  p{s['page']:02d} -> {mp3.name}")


if __name__ == "__main__":
    main()
