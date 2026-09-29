#!/usr/bin/env python3
"""Lint interactive-figure files under src/viz.

Usage: python3 lint_viz.py            (checks every viz named in src/viz/*.manifest.json)
       python3 lint_viz.py NAME ...   (checks only those viz names)
Exit code 0 = no errors.
"""
import json
import pathlib
import re
import subprocess
import sys
from html.parser import HTMLParser

SP = pathlib.Path(__file__).resolve().parent
VIZ = SP / "src" / "viz"
FRAG = SP / "src" / "frag"
VOID = {"br", "hr", "img", "input", "meta", "link", "col", "source", "wbr", "area", "base", "embed", "track", "param"}
FORBIDDEN = {"script", "style", "html", "head", "body", "link", "meta", "iframe", "object", "embed", "img", "form", "video", "audio"}
EMOJI_RE = re.compile("[\U0001F000-\U0001FAFF✅❌⚠⭐✨❗❓]")


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.errors, self.warns = [], [], []
        self.top = []
        self.sims, self.figs, self.ids = [], 0, {}
        self.has_h4 = False
        self.has_caption = False
        self.depth = 0

    def err(self, m):
        self.errors.append(f"line {self.getpos()[0]}: {m}")

    def warn(self, m):
        self.warns.append(f"line {self.getpos()[0]}: {m}")

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = (a.get("class") or "").split()
        if not self.stack:
            self.top.append((tag, cls))
        if tag in FORBIDDEN:
            self.err(f"forbidden tag <{tag}>")
        for k in a:
            if k.startswith("on"):
                self.err(f"inline event handler {k}=")
        if "style" in a:
            self.warn("inline style attribute (prefer classes)")
        for k in ("src", "href"):
            if a.get(k) and (a[k].startswith("http") or a[k].startswith("//")):
                self.err(f"external resource {k}={a[k][:40]}")
        if "id" in a:
            if a["id"] in self.ids:
                self.err(f"duplicate id {a['id']}")
            self.ids[a["id"]] = 1
        if tag == "figure" and "simbox" in cls:
            if not a.get("data-sim"):
                self.err("figure.simbox needs data-sim")
            else:
                self.sims.append(a["data-sim"])
            if not a.get("data-title"):
                self.err("figure.simbox needs data-title")
        if tag == "figure" and "dg" in cls:
            self.figs += 1
        if tag == "h4":
            self.has_h4 = True
        if tag == "figcaption":
            self.has_caption = True
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.err(f"stray </{tag}>")
            return
        if self.stack[-1][0] != tag:
            self.err(f"</{tag}> closes <{self.stack[-1][0]}> opened at line {self.stack[-1][1]}")
            for i in range(len(self.stack) - 1, -1, -1):
                if self.stack[i][0] == tag:
                    del self.stack[i:]
                    break
            return
        self.stack.pop()

    def handle_data(self, d):
        if EMOJI_RE.search(d):
            self.warn(f"emoji {EMOJI_RE.search(d).group(0)!r}")


def topic_ids():
    ids = set()
    for f in FRAG.glob("*.html"):
        ids |= set(re.findall(r'<article class="topic" id="([^"]+)"', f.read_text(encoding="utf-8")))
    return ids


def js_check(path):
    if subprocess.run(["node", "--check", str(path)], capture_output=True).returncode != 0:
        r = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
        return [f"{path.name}: JS syntax error: {r.stderr.strip().splitlines()[0] if r.stderr else '?'}"]
    return []


def main(argv):
    only = set(argv[1:])
    entries = []
    for mf in sorted(VIZ.glob("*.manifest.json")):
        try:
            data = json.loads(mf.read_text(encoding="utf-8"))
        except Exception as e:
            print(f"ERROR {mf.name}: invalid JSON ({e})")
            return 1
        for e in data:
            entries.append((mf.name, e))
    topics = topic_ids()
    rc = 0
    seen = set()
    for mfname, e in entries:
        name = e.get("name")
        if only and name not in only:
            continue
        errs, warns = [], []
        if e.get("topic") not in topics:
            errs.append(f"{mfname}: topic {e.get('topic')!r} does not exist in src/frag")
        if e.get("where", "after-ex") not in ("after-key", "after-origin", "after-ex"):
            errs.append(f"{mfname}: bad where {e.get('where')!r}")
        hp = VIZ / f"{name}.html"
        if not hp.exists():
            errs.append(f"missing {name}.html")
        else:
            text = hp.read_text(encoding="utf-8")
            p = P()
            p.feed(text)
            p.close()
            for tag, line in p.stack:
                p.errors.append(f"line {line}: <{tag}> never closed")
            errs += p.errors
            warns += p.warns
            if len(p.top) != 1 or p.top[0][0] != "section" or "sim" not in p.top[0][1] or "blk" not in p.top[0][1]:
                errs.append('snippet must be exactly one <section class="blk sim"> element')
            if not p.has_h4:
                errs.append("needs <h4> label (ลองเล่น for interactive, ภาพ for figures)")
            if not p.sims and not p.figs:
                errs.append("needs a figure.simbox[data-sim] or figure.dg")
            if p.sims and not p.has_caption:
                errs.append("simbox needs a <figcaption> saying what to do and how to read it")
            for sim in p.sims:
                jp = VIZ / f"{sim}.js"
                if not jp.exists():
                    errs.append(f"data-sim={sim!r} but src/viz/{sim}.js is missing")
                else:
                    src = jp.read_text(encoding="utf-8")
                    if not re.search(r"M6SIM\.register\(\s*['\"]%s['\"]" % re.escape(sim), src):
                        errs.append(f"{sim}.js does not call M6SIM.register('{sim}', ...)")
                    errs += js_check(jp)
                    for bad in ("eval(", "new Function", "document.write", "localStorage", "fetch(", "XMLHttpRequest", "innerHTML +="):
                        if bad in src:
                            errs.append(f"{sim}.js uses {bad!r}")
                    if "requestAnimationFrame" in src and "api.loop" not in src and "api.tween" not in src:
                        warns.append(f"{sim}.js calls requestAnimationFrame directly; use api.loop / api.tween (they pause off-screen and honour reduced motion)")
                    if "setInterval" in src:
                        warns.append(f"{sim}.js uses setInterval; prefer api.loop")
        key = (name, e.get("topic"))
        if key in seen:
            errs.append("listed twice for the same topic")
        seen.add(key)
        print(f"== {name} -> {e.get('topic')} ({e.get('where', 'after-ex')})")
        for w in warns:
            print("   WARN ", w)
        for x in errs:
            print("   ERROR", x)
        if errs:
            rc = 1
    print("OK: no errors" if rc == 0 else "FAILED")
    return rc


if __name__ == "__main__":
    sys.exit(main(sys.argv))
