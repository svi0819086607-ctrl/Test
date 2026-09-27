#!/usr/bin/env python3
"""WCAG 2.x contrast ratio checker.

Usage:
  python contrast.py "#FFFFFF" "#00BF1C"               # one pair: foreground background
  python contrast.py "#fff/#556800" "#6C6B6C/#FFFFFF"  # several fg/bg pairs

Thresholds (WCAG 2.x):
  AA  - normal text 4.5, large text (>= 24px, or >= 18.66px bold) and UI parts 3.0
  AAA - normal text 7.0, large text 4.5
"""
import sys


def parse(color):
    c = color.strip().lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    if len(c) != 6:
        raise ValueError(f"not a hex color: {color!r}")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def luminance(rgb):
    def channel(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (channel(v) for v in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(fg, bg):
    hi, lo = sorted((luminance(parse(fg)), luminance(parse(bg))), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def mark(ok):
    return "pass" if ok else "FAIL"


def main(args):
    if len(args) == 2 and "/" not in args[0] + args[1]:
        pairs = [(args[0], args[1])]
    elif args and all(a.count("/") == 1 for a in args):
        pairs = [tuple(a.split("/")) for a in args]
    else:
        sys.exit(__doc__)
    for fg, bg in pairs:
        r = ratio(fg, bg)
        print(f"{fg} on {bg}: {r:.2f}:1 | normal text AA {mark(r >= 4.5)}, AAA {mark(r >= 7)}"
              f" | large text/UI AA {mark(r >= 3)}, AAA {mark(r >= 4.5)}")


if __name__ == "__main__":
    main(sys.argv[1:])
