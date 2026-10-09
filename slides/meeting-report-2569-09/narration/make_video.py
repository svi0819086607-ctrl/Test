#!/usr/bin/env python3
"""Join slide images + per-page narration (out/pNN.mp3) into one 1080p video.

Usage:
  python3 make_video.py --slides DIR_WITH_pNN.png [--out deck-with-narration.mp4]

Slides come from a Canva PNG export (1920x1080), saved as p01.png ... p38.png.
Each slide stays on screen for its narration plus a short pause before/after.
"""
import argparse
import subprocess
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
LEAD, TAIL, FADE = 0.4, 0.8, 0.25


def duration(path):
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "csv=p=0", str(path)]).decode())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slides", required=True)
    ap.add_argument("--audio", default=str(HERE / "out"))
    ap.add_argument("--out", default=str(HERE.parent / "deck-with-narration.mp4"))
    a = ap.parse_args()

    slides = sorted(Path(a.slides).glob("p[0-9][0-9].png"))
    with tempfile.TemporaryDirectory() as tmp:
        parts = []
        for png in slides:
            mp3 = Path(a.audio) / f"{png.stem}.mp3"
            d = LEAD + duration(mp3) + TAIL
            seg = Path(tmp) / f"{png.stem}.mp4"
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error",
                "-loop", "1", "-framerate", "30", "-t", f"{d:.3f}", "-i", str(png),
                "-i", str(mp3),
                "-filter_complex",
                f"[0:v]scale=1920:1080,format=yuv420p,"
                f"fade=in:d={FADE},fade=out:st={d - FADE:.3f}:d={FADE}[v];"
                f"[1:a]adelay={int(LEAD * 1000)}:all=1,apad,"
                f"aformat=sample_rates=44100:channel_layouts=stereo[a]",
                "-map", "[v]", "-map", "[a]", "-t", f"{d:.3f}",
                "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                "-c:a", "aac", "-b:a", "160k", str(seg),
            ], check=True)
            parts.append(seg)
            print(f"  {png.stem}  {d:5.1f}s")
        lst = Path(tmp) / "list.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in parts))
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
            "-i", str(lst), "-c", "copy", "-movflags", "+faststart", a.out,
        ], check=True)
    print(f"-> {a.out}  ({duration(a.out) / 60:.1f} min)")


if __name__ == "__main__":
    main()
