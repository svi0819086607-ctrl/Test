#!/usr/bin/env python3
"""Render an HTML file or a URL to PNG, so you can judge the design as users see it.

Usage:
  python screenshot.py page.html before.png              # mobile 390x844 at 2x
  python screenshot.py page.html after.png --desktop     # 1440x900
  python screenshot.py https://example.com out.png --width 768 --height 1024

By default it saves two images: the full page (before.png) and only what fits on
the first screen (before-first-screen.png). The first-screen shot shows what users
see without scrolling, and it is where fixed/sticky bars appear in their real
position. Use --no-full-page to save only the first screen.

If fonts, images or stylesheets fail to load (offline sandbox, proxy, bad URL), the
script prints a warning: the render then uses fallbacks, so judge those parts from
the code instead of the picture.

Needs Playwright for Python (`pip install playwright`) and a Chromium build
(`playwright install chromium`). If Chromium is already on the machine, set
CHROMIUM_PATH to its binary instead of downloading one.
"""
import argparse
import os
import pathlib
import shutil
import sys

FALLBACK_BROWSERS = [
    os.environ.get("CHROMIUM_PATH"),
    "/opt/pw-browsers/chromium",
    shutil.which("chromium"),
    shutil.which("chromium-browser"),
    shutil.which("google-chrome"),
]


def launch(playwright):
    try:
        return playwright.chromium.launch()
    except Exception as first_error:
        for path in filter(None, FALLBACK_BROWSERS):
            if os.path.exists(path):
                return playwright.chromium.launch(executable_path=path)
        sys.exit(f"Could not start Chromium ({first_error}).\n"
                 "Run `playwright install chromium` or set CHROMIUM_PATH.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("target", help="HTML file path or URL")
    ap.add_argument("out", help="output PNG path")
    ap.add_argument("--desktop", action="store_true", help="1440x900 instead of a 390x844 phone")
    ap.add_argument("--width", type=int)
    ap.add_argument("--height", type=int)
    ap.add_argument("--no-full-page", action="store_true", help="save only the first screen")
    args = ap.parse_args()

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("Playwright is not installed. Run `pip install playwright`, "
                 "or review the code without rendering and say so.")

    width, height = (1440, 900) if args.desktop else (390, 844)
    width, height = args.width or width, args.height or height
    url = args.target if "://" in args.target else pathlib.Path(args.target).resolve().as_uri()
    out = pathlib.Path(args.out)
    failed = []

    with sync_playwright() as p:
        browser = launch(p)
        page = browser.new_page(viewport={"width": width, "height": height},
                                device_scale_factor=1 if args.desktop else 2)
        page.on("requestfailed", lambda r: failed.append(f"{r.url[:90]} ({r.failure})"))
        page.goto(url, wait_until="networkidle")
        page.evaluate("document.fonts.ready.then(() => true)")
        page.wait_for_timeout(300)  # let transitions settle
        if args.no_full_page:
            page.screenshot(path=str(out))
            saved = [out]
        else:
            first = out.with_name(f"{out.stem}-first-screen{out.suffix}")
            page.screenshot(path=str(out), full_page=True)
            page.screenshot(path=str(first))
            saved = [out, first]
        browser.close()

    print(f"saved {', '.join(map(str, saved))} ({width}x{height} viewport)")
    if failed:
        unique = list(dict.fromkeys(failed))
        print(f"WARNING: {len(unique)} resource(s) failed to load, so the render uses fallbacks:")
        for item in unique[:5]:
            print(f"  - {item}")


if __name__ == "__main__":
    main()
