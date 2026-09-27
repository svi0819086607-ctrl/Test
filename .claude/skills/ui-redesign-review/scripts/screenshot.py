#!/usr/bin/env python3
"""Render an HTML file or a URL to PNG, so you can judge the design as users see it.

Usage:
  python screenshot.py page.html before.png              # mobile 390x844 at 2x, full page
  python screenshot.py page.html after.png --desktop     # 1440x900
  python screenshot.py https://example.com out.png --width 768 --height 1024 --no-full-page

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
    ap.add_argument("--no-full-page", action="store_true", help="capture only the first screen")
    args = ap.parse_args()

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("Playwright is not installed. Run `pip install playwright`, "
                 "or review the code without rendering and say so.")

    width, height = (1440, 900) if args.desktop else (390, 844)
    width, height = args.width or width, args.height or height
    url = args.target if "://" in args.target else pathlib.Path(args.target).resolve().as_uri()

    with sync_playwright() as p:
        browser = launch(p)
        page = browser.new_page(viewport={"width": width, "height": height},
                                device_scale_factor=1 if args.desktop else 2)
        page.goto(url, wait_until="networkidle")
        page.wait_for_timeout(300)  # let fonts and transitions settle
        page.screenshot(path=args.out, full_page=not args.no_full_page)
        browser.close()
    print(f"saved {args.out} ({width}x{height} viewport)")


if __name__ == "__main__":
    main()
